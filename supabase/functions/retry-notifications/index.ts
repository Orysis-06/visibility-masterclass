import { createClient } from "@supabase/supabase-js";

import {
  getOrganiserRecipients,
  type NotificationResult,
  type RecipientDelivery,
  type RegistrationData,
  sendOrganiserEmail,
  sendParticipantEmail,
} from "../_shared/notifications.ts";
import type { Database } from "../_shared/database.types.ts";

type RetryRequest = {
  registrationId: string;
  channel: "email";
  notificationType: "participant_confirmation" | "organiser_notification";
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

  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return json({ error: "Authentication required" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) {
    console.error("Supabase authentication configuration is missing");
    return json({ error: "Notification service is not configured" }, 500);
  }

  const supabase = createClient<Database>(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return json({ error: "Authentication required" }, 401);
  }

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) {
    console.error("Supabase service-role configuration is missing");
    return json({ error: "Notification service is not configured" }, 500);
  }
  const service = createClient<Database>(supabaseUrl, serviceRoleKey);
  const { data: admin, error: adminError } = await service
    .from("admin_users")
    .select("id")
    .eq("id", userData.user.id)
    .eq("is_active", true)
    .maybeSingle();
  if (adminError) {
    console.error("Administrator lookup failed", adminError);
    return json(
      { error: "Notification service is temporarily unavailable" },
      503,
    );
  }
  if (!admin) return json({ error: "Administrator access required" }, 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON request body" }, 400);
  }
  const parsed = parseRetryRequest(body);
  if ("error" in parsed) return json({ error: parsed.error }, 400);

  const { data: registration, error: registrationError } = await service
    .from("registrations")
    .select("id, full_name, email, phone")
    .eq("id", parsed.data.registrationId)
    .maybeSingle();
  if (registrationError) {
    console.error("Registration lookup failed", registrationError);
    return json(
      { error: "Notification service is temporarily unavailable" },
      503,
    );
  }
  if (!registration) return json({ error: "Registration not found" }, 404);

  const { data: existingSuccesses, error: existingSuccessError } = await service
    .from("notification_logs")
    .select("recipient")
    .eq("registration_id", registration.id)
    .eq("channel", parsed.data.channel)
    .eq("notification_type", parsed.data.notificationType)
    .eq("delivery_status", "sent");
  if (existingSuccessError) {
    console.error("Notification history lookup failed", existingSuccessError);
    return json(
      { error: "Notification service is temporarily unavailable" },
      503,
    );
  }
  if (
    parsed.data.notificationType === "participant_confirmation" &&
    existingSuccesses?.length
  ) {
    return json({ ok: true, duplicate: true });
  }
  const previouslyDelivered = new Set(
    (existingSuccesses ?? []).flatMap(({ recipient }) =>
      recipient.split(",").map((value) => value.trim().toLowerCase()).filter(
        Boolean,
      )
    ),
  );

  let result: NotificationResult;
  try {
    result = parsed.data.notificationType === "organiser_notification"
      ? await sendOrganiserEmail(registration, [...previouslyDelivered])
      : await sendParticipantEmail(registration);
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Gmail SMTP delivery failed.";
    const { error: logError } = await service.from("notification_logs").insert({
      registration_id: registration.id,
      channel: parsed.data.channel,
      notification_type: parsed.data.notificationType,
      recipient: getNotificationRecipient(registration, parsed.data),
      delivery_status: "failed",
      error_message: message,
      attempt_count: 2,
    });
    if (logError) console.error("Failed to log notification failure", logError);
    return json({ ok: false, error: message }, 502);
  }

  if (result === null) {
    return json({ ok: true, skipped: true });
  }
  if (isRecipientDeliveryResult(result)) {
    if (!result.deliveries.length) {
      return json({ ok: true, duplicate: true });
    }

    let hasLogError = false;
    for (const delivery of result.deliveries) {
      const { error: logError } = await service.from("notification_logs")
        .insert(
          {
            registration_id: registration.id,
            channel: parsed.data.channel,
            notification_type: parsed.data.notificationType,
            recipient: delivery.recipient,
            provider_message_id: delivery.providerMessageId,
            delivery_status: delivery.status,
            error_message: delivery.errorMessage ?? null,
            attempt_count: 2,
          },
        );
      if (logError) {
        hasLogError = true;
        console.error(
          "Failed to log organiser notification delivery",
          logError,
        );
      }
    }
    if (hasLogError) {
      return json(
        { error: "Some notification deliveries could not be logged" },
        500,
      );
    }
    if (result.deliveries.some((delivery) => delivery.status === "failed")) {
      return json(
        {
          ok: false,
          error:
            "One or more organiser emails failed; retry the failed deliveries.",
        },
        502,
      );
    }
    return json({ ok: true });
  }

  const { error: logError } = await service.from("notification_logs").insert({
    registration_id: registration.id,
    channel: parsed.data.channel,
    notification_type: parsed.data.notificationType,
    recipient: getNotificationRecipient(registration, parsed.data),
    provider_message_id: result.providerMessageId,
    delivery_status: "sent",
    attempt_count: 2,
  });
  if (logError) {
    console.error("Failed to log notification success", logError);
    return json(
      { error: "Notification was sent but could not be logged" },
      500,
    );
  }
  return json({ ok: true });
});

function getNotificationRecipient(
  registration: RegistrationData,
  request: RetryRequest,
): string {
  if (request.notificationType === "organiser_notification") {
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

function parseRetryRequest(
  body: unknown,
): { data: RetryRequest } | { error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: "Request body must be an object" };
  }
  const value = body as Record<string, unknown>;
  if (
    typeof value.registrationId !== "string" || !isUuid(value.registrationId)
  ) {
    return { error: "A valid registrationId is required" };
  }
  if (value.channel !== "email") {
    return { error: "Invalid channel" };
  }
  if (
    value.notificationType !== "participant_confirmation" &&
    value.notificationType !== "organiser_notification"
  ) {
    return { error: "Invalid notificationType" };
  }
  return {
    data: {
      registrationId: value.registrationId,
      channel: value.channel,
      notificationType: value.notificationType,
    },
  };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    .test(value);
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
