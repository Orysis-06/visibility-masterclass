import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  getOrganiserRecipients,
  type NotificationResult,
  type RecipientDelivery,
  type RegistrationData,
  sendOrganiserEmail,
  sendParticipantEmail,
} from "../_shared/notifications.ts";
import type { Database } from "../_shared/database.types.ts";

type RegistrationRequest = {
  idempotencyKey: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  organisation?: string;
  socialAccount: string;
  platforms: string[];
  challenge: string;
  topics: string[];
  achievement: string;
  attendance: string;
  referral: string;
  futureTraining: string;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON request body" }, 400);
  }

  const parsed = parseRegistrationRequest(payload);
  if ("error" in parsed) return json({ error: parsed.error }, 400);
  const registrationRequest = parsed.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    "unknown";
  const ipHash = await sha256(ip);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing Supabase server configuration");
  }

  const supabase = createClient<Database>(supabaseUrl, serviceRoleKey);

  const { data: allowed, error: rateLimitError } = await supabase.rpc(
    "consume_registration_attempt",
    { p_ip_hash: ipHash },
  );
  if (rateLimitError) {
    return json({ error: "Registration service temporarily unavailable" }, 503);
  }
  if (!allowed) {
    return json(
      { error: "Too many registration attempts. Please try again later." },
      429,
    );
  }

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id")
    .eq("slug", "visibility-masterclass-2026")
    .single();
  if (eventError || !event) {
    console.error("Registration event lookup failed", eventError);
    return json({ error: "The registration event is unavailable" }, 503);
  }

  const fullName = clean(registrationRequest.fullName);
  const email = clean(registrationRequest.email).toLowerCase();
  const phone = clean(registrationRequest.phone);
  const idempotencyKey = clean(registrationRequest.idempotencyKey);

  const { data: existingByKey, error: idempotencyLookupError } = await supabase
    .from("registrations")
    .select("id")
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();
  if (idempotencyLookupError) {
    console.error(
      "Registration idempotency lookup failed",
      idempotencyLookupError,
    );
    return json({ error: "Registration service temporarily unavailable" }, 503);
  }
  if (existingByKey) {
    return json({
      ok: true,
      registrationId: existingByKey.id,
      duplicate: true,
    });
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: recent, error: recentLookupError } = await supabase
    .from("registrations")
    .select("id")
    .eq("event_id", event.id)
    .ilike("email", email)
    .gte("registered_at", since)
    .limit(1)
    .maybeSingle();
  if (recentLookupError) {
    console.error("Recent registration lookup failed", recentLookupError);
    return json({ error: "Registration service temporarily unavailable" }, 503);
  }
  if (recent) {
    return json({ ok: true, registrationId: recent.id, duplicate: true });
  }

  const registrationPayload = {
    event_id: event.id,
    idempotency_key: idempotencyKey,
    full_name: fullName,
    email,
    phone,
    city: clean(registrationRequest.city),
    category: clean(registrationRequest.category),
    organisation: clean(registrationRequest.organisation ?? ""),
    social_account: clean(registrationRequest.socialAccount),
    platforms: registrationRequest.platforms,
    challenge: clean(registrationRequest.challenge),
    topics: registrationRequest.topics,
    achievement: clean(registrationRequest.achievement),
    attendance: clean(registrationRequest.attendance),
    referral: clean(registrationRequest.referral),
    future_training: clean(registrationRequest.futureTraining),
  };

  const { data: registration, error: insertError } = await supabase
    .from("registrations")
    .insert(registrationPayload)
    .select("id, full_name, email, phone")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      const { data: duplicate, error: duplicateLookupError } = await supabase
        .from("registrations")
        .select("id")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (duplicateLookupError) {
        console.error(
          "Duplicate registration lookup failed",
          duplicateLookupError,
        );
        return json(
          { error: "Registration service temporarily unavailable" },
          503,
        );
      }
      if (duplicate) {
        return json({
          ok: true,
          registrationId: duplicate.id,
          duplicate: true,
        });
      }
      return json({ error: "A conflicting registration already exists" }, 409);
    }
    console.error("Registration insert failed", insertError);
    return json(
      { error: "Your registration could not be stored. Please try again." },
      500,
    );
  }

  const notificationRegistration: RegistrationData = {
    id: registration.id,
    full_name: registration.full_name,
    email: registration.email,
    phone: registration.phone,
  };

  await sendAndLog(
    supabase,
    notificationRegistration,
    "participant_confirmation",
    sendParticipantEmail,
  );
  await sendAndLog(
    supabase,
    notificationRegistration,
    "organiser_notification",
    sendOrganiserEmail,
  );

  return json({ ok: true, registrationId: registration.id, duplicate: false });
});

async function sendAndLog(
  supabase: SupabaseClient<Database>,
  registration: RegistrationData,
  notificationType: "participant_confirmation" | "organiser_notification",
  sender: (registration: RegistrationData) => Promise<NotificationResult>,
) {
  try {
    const result = await sender(registration);
    if (result === null) return;
    if (isRecipientDeliveryResult(result)) {
      for (const delivery of result.deliveries) {
        const { error: logError } = await supabase
          .from("notification_logs")
          .insert({
            registration_id: registration.id,
            channel: "email",
            notification_type: notificationType,
            recipient: delivery.recipient,
            provider_message_id: delivery.providerMessageId,
            delivery_status: delivery.status,
            error_message: delivery.errorMessage ?? null,
          });
        if (logError) {
          console.error("Organiser notification log insert failed", logError);
        }
      }
      return;
    }

    const { error: logError } = await supabase
      .from("notification_logs")
      .insert({
        registration_id: registration.id,
        channel: "email",
        notification_type: notificationType,
        recipient: getNotificationRecipient(registration, notificationType),
        provider_message_id: result.providerMessageId,
        delivery_status: "sent",
      });
    if (logError) {
      console.error("Notification success log insert failed", logError);
    }
  } catch (error) {
    const { error: logError } = await supabase
      .from("notification_logs")
      .insert({
        registration_id: registration.id,
        channel: "email",
        notification_type: notificationType,
        recipient: getNotificationRecipient(registration, notificationType),
        delivery_status: "failed",
        error_message: error instanceof Error ? error.message : String(error),
      });
    if (logError) {
      console.error("Notification failure log insert failed", logError);
    }
  }
}

function getNotificationRecipient(
  registration: RegistrationData,
  notificationType: "participant_confirmation" | "organiser_notification",
) {
  if (notificationType === "organiser_notification") {
    return getOrganiserRecipients().join(", ") ||
      Deno.env.get("ORGANISER_NOTIFICATION_EMAIL") || "";
  }
  return registration.email;
}

function isRecipientDeliveryResult(
  result: NotificationResult,
): result is { deliveries: RecipientDelivery[] } {
  return typeof result === "object" && result !== null &&
    "deliveries" in result;
}

function parseRegistrationRequest(
  payload: unknown,
): { data: RegistrationRequest } | { error: string } {
  if (
    typeof payload !== "object" || payload === null || Array.isArray(payload)
  ) {
    return { error: "Request body must be an object" };
  }
  const body = payload as Record<string, unknown>;
  if (
    typeof body.idempotencyKey !== "string" ||
    !isUuid(clean(body.idempotencyKey))
  ) {
    return { error: "A valid idempotency key is required" };
  }
  const requiredFields = [
    "fullName",
    "phone",
    "email",
    "city",
    "category",
    "socialAccount",
    "challenge",
    "achievement",
    "attendance",
    "referral",
    "futureTraining",
  ] as const;
  for (const field of requiredFields) {
    if (typeof body[field] !== "string" || !clean(body[field])) {
      return { error: `Missing or invalid field: ${field}` };
    }
  }
  if (!/^\S+@\S+\.\S+$/.test(clean(body.email))) {
    return { error: "A valid email address is required" };
  }
  if (!/^\+?[0-9 ()-]{7,20}$/.test(clean(body.phone))) {
    return { error: "A valid phone number is required" };
  }
  if (!isStringArray(body.platforms) || !isStringArray(body.topics)) {
    return { error: "Platforms and topics must be arrays of strings" };
  }
  if (
    body.organisation !== undefined &&
    typeof body.organisation !== "string"
  ) {
    return { error: "Organisation must be a string" };
  }
  return {
    data: {
      idempotencyKey: body.idempotencyKey,
      fullName: clean(body.fullName),
      email: clean(body.email),
      phone: clean(body.phone),
      city: clean(body.city),
      category: clean(body.category),
      organisation: typeof body.organisation === "string"
        ? clean(body.organisation)
        : undefined,
      socialAccount: clean(body.socialAccount),
      platforms: body.platforms,
      challenge: clean(body.challenge),
      topics: body.topics,
      achievement: clean(body.achievement),
      attendance: clean(body.attendance),
      referral: clean(body.referral),
      futureTraining: clean(body.futureTraining),
    },
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) &&
    value.every((item) => typeof item === "string");
}

function clean(value: unknown): string {
  return typeof value === "string"
    ? [...value]
      .filter((character) => {
        const code = character.charCodeAt(0);
        return code > 0x1f && code !== 0x7f;
      })
      .join("")
      .trim()
      .slice(0, 1000)
    : "";
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    .test(
      value,
    );
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
