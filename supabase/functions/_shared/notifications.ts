declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};

import type { Database } from "./database.types.ts";

export type RegistrationData = Pick<
  Database["public"]["Tables"]["registrations"]["Row"],
  "id" | "full_name" | "email" | "phone"
>;

export type NotificationResult = string | null;

export async function sendParticipantEmail(
  registration: RegistrationData,
): Promise<string | null> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const sender = Deno.env.get("RESEND_FROM_EMAIL");
  if (!apiKey || !sender) {
    throw new Error("RESEND_API_KEY or RESEND_FROM_EMAIL is not configured");
  }

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#121126">
    <div style="background:#062971;padding:24px;color:white;border-radius:8px 8px 0 0">
      <h1 style="margin:0;font-size:24px">The Visibility Masterclass</h1>
      <p style="margin:8px 0 0;color:#f6c004;font-weight:bold">Learn. Position. Grow.</p>
    </div>
    <div style="padding:28px;border:1px solid #e3e7ed">
      <p>Hello ${escapeHtml(registration.full_name)},</p>
      <p>Your registration for <b>The Visibility Masterclass</b> was successful.</p>
      <p><b>Dates:</b> 16–17 December 2026<br>
         <b>Time:</b> 19:00–20:00 Hours<br>
         <b>Venue:</b> Online via Google Meet<br>
         <b>Fee:</b> Free</p>
      <p>The Google Meet joining link and relevant joining instructions will be communicated separately.</p>
      <p>Thank you for registering.</p>
    </div>
  </div>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: sender,
      to: [registration.email],
      subject: "Registration confirmed: The Visibility Masterclass",
      html,
    }),
  });
  const result = await readResponse(response);
  if (!response.ok) {
    throw new Error(
      getStringProperty(result, "message") ||
        `Resend returned HTTP ${response.status}`,
    );
  }
  return getStringProperty(result, "id") || null;
}

export async function sendOrganiserEmail(
  registration: RegistrationData,
): Promise<string | null> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const sender = Deno.env.get("RESEND_FROM_EMAIL");
  const organiserEmail = Deno.env.get("ORGANISER_NOTIFICATION_EMAIL");
  if (
    !apiKey || !sender || !organiserEmail || organiserEmail.includes("YOUR_")
  ) {
    return null;
  }

  const participantName = escapeHtml(registration.full_name);
  const participantEmail = escapeHtml(registration.email);
  const participantPhone = escapeHtml(registration.phone);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: sender,
      to: [organiserEmail],
      subject: "New registration: The Visibility Masterclass",
      html: `<p>A new participant registered: <b>${participantName}</b></p>
             <p>Email: ${participantEmail}<br>Phone: ${participantPhone}</p>
             <p>Registration ID: ${registration.id}</p>`,
    }),
  });
  const result = await readResponse(response);
  if (!response.ok) {
    throw new Error(
      getStringProperty(result, "message") ||
        `Resend returned HTTP ${response.status}`,
    );
  }
  return getStringProperty(result, "id") || null;
}

async function readResponse(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    const result: unknown = JSON.parse(text);
    return result;
  } catch {
    if (response.ok) {
      throw new Error("Notification provider returned an invalid response");
    }
    return null;
  }
}

function getProperty(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }
  return Object.hasOwn(value, key) ? Reflect.get(value, key) : undefined;
}

function getStringProperty(value: unknown, key: string): string | undefined {
  const property = getProperty(value, key);
  return typeof property === "string" ? property : undefined;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
