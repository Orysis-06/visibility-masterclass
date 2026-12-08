import { createClient } from "@supabase/supabase-js";

import {
  type NotificationResult,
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

  const { data: existingSuccess, error: existingSuccessError } = await service
    .from("notification_logs")
    .select("id")
    .eq("registration_id", registration.id)
    .eq("channel", parsed.data.channel)
    .eq("notification_type", parsed.data.notificationType)
    .eq("delivery_status", "sent")
    .limit(1)
    .maybeSingle();
  if (existingSuccessError) {
    console.error("Notification history lookup failed", existingSuccessError);
    return json(
      { error: "Notification service is temporarily unavailable" },
      503,
    );
  }
  if (existingSuccess) return json({ ok: true, duplicate: true });

  const sender = getSender(parsed.data);
  let result: NotificationResult;
  try {
    result = await sender(registration);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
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
  const providerMessageId = result;
  const { error: logError } = await service.from("notification_logs").insert({
    registration_id: registration.id,
    channel: parsed.data.channel,
    notification_type: parsed.data.notificationType,
    recipient: getNotificationRecipient(registration, parsed.data),
    provider_message_id: providerMessageId,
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

function getSender(
  request: RetryRequest,
): (registration: RegistrationData) => Promise<NotificationResult> {
  if (request.notificationType === "organiser_notification") {
    return sendOrganiserEmail;
  }
  return sendParticipantEmail;
}

function getNotificationRecipient(
  registration: RegistrationData,
  request: RetryRequest,
): string {
  if (request.notificationType === "organiser_notification") {
    return Deno.env.get("ORGANISER_NOTIFICATION_EMAIL") || "";
  }
  return registration.email;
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
