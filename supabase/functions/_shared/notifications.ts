declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};

import type { Database } from "./database.types.ts";
import nodemailer from "npm:nodemailer@9.1.1";

export type RegistrationData = Pick<
  Database["public"]["Tables"]["registrations"]["Row"],
  "id" | "full_name" | "email" | "phone"
>;

export type RecipientDelivery = {
  recipient: string;
  status: "sent" | "failed";
  providerMessageId: string | null;
  errorMessage?: string;
};

export type NotificationResult =
  | { status: "sent"; providerMessageId: string | null }
  | null
  | { deliveries: RecipientDelivery[] };

type OrganiserRecipientConfiguration = {
  recipients: string[];
  invalidRecipients: string[];
};

export function getOrganiserRecipients(): string[] {
  return parseOrganiserRecipients()?.recipients ?? [];
}

export async function sendParticipantEmail(
  registration: RegistrationData,
): Promise<NotificationResult> {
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
      <p>The Google Meet joining link and relevant joining instructions will be communicated.</p>
      <p>Thank you for registering.</p>
    </div>
  </div>`;

  const { transporter, from } = createGmailTransport();
  try {
    const result = await transporter.sendMail({
      from,
      to: registration.email,
      subject: "Registration confirmed: The Visibility Masterclass",
      html,
    });
    return {
      status: "sent",
      providerMessageId:
        typeof result.messageId === "string" && result.messageId
          ? result.messageId
          : null,
    };
  } catch (error) {
    throw toSmtpError(error);
  } finally {
    transporter.close();
  }
}

export async function sendOrganiserEmail(
  registration: RegistrationData,
  skipRecipients: string[] = [],
): Promise<NotificationResult> {
  const configuration = parseOrganiserRecipients();
  if (!configuration) {
    return null;
  }

  const skipped = new Set(
    skipRecipients.map((recipient) => recipient.toLowerCase()),
  );
  const deliveries: RecipientDelivery[] = configuration.invalidRecipients.map(
    (recipient) => ({
      recipient,
      status: "failed",
      providerMessageId: null,
      errorMessage: "Invalid organiser email address.",
    }),
  );
  const pendingRecipients = configuration.recipients.filter((recipient) =>
    !skipped.has(recipient.toLowerCase())
  );
  if (!pendingRecipients.length) return { deliveries };

  const { transporter, from } = createGmailTransport();
  const participantName = escapeHtml(registration.full_name);
  const participantEmail = escapeHtml(registration.email);
  const participantPhone = escapeHtml(registration.phone);

  try {
    for (const recipient of pendingRecipients) {
      try {
        const result = await transporter.sendMail({
          from,
          to: recipient,
          subject: "New registration: The Visibility Masterclass",
          html: `<p>A new participant registered: <b>${participantName}</b></p>
             <p>Email: ${participantEmail}<br>Phone: ${participantPhone}</p>
             <p>Registration ID: ${registration.id}</p>`,
        });
        deliveries.push({
          recipient,
          status: "sent",
          providerMessageId: typeof result.messageId === "string"
            ? result.messageId
            : null,
        });
      } catch (error) {
        deliveries.push({
          recipient,
          status: "failed",
          providerMessageId: null,
          errorMessage: toSmtpError(error).message,
        });
      }
    }
  } finally {
    transporter.close();
  }

  return { deliveries };
}

function parseOrganiserRecipients():
  | OrganiserRecipientConfiguration
  | null {
  const configured = Deno.env.get("ORGANISER_NOTIFICATION_EMAIL");
  if (!configured?.trim()) return null;

  const recipients: string[] = [];
  const invalidRecipients: string[] = [];
  const seen = new Set<string>();

  for (const value of configured.split(",")) {
    const recipient = value.trim();
    if (!recipient) continue;

    const key = recipient.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    if (isValidEmailAddress(recipient)) {
      recipients.push(recipient);
    } else {
      invalidRecipients.push(recipient);
    }
  }

  if (!recipients.length && !invalidRecipients.length) {
    invalidRecipients.push(configured.trim());
  }

  return { recipients, invalidRecipients };
}

function createGmailTransport() {
  const config = {
    GMAIL_SMTP_HOST: Deno.env.get("GMAIL_SMTP_HOST"),
    GMAIL_SMTP_PORT: Deno.env.get("GMAIL_SMTP_PORT"),
    GMAIL_SMTP_USER: Deno.env.get("GMAIL_SMTP_USER"),
    GMAIL_SMTP_APP_PASSWORD: Deno.env.get("GMAIL_SMTP_APP_PASSWORD"),
    GMAIL_FROM_EMAIL: Deno.env.get("GMAIL_FROM_EMAIL"),
    GMAIL_FROM_NAME: Deno.env.get("GMAIL_FROM_NAME"),
  };
  const missing = Object.entries(config)
    .filter(([, value]) => !value?.trim())
    .map(([name]) => name);
  if (missing.length) {
    throw new Error(`Missing Gmail SMTP configuration: ${missing.join(", ")}`);
  }

  const host = config.GMAIL_SMTP_HOST!.trim();
  if (host.toLowerCase() !== "smtp.gmail.com") {
    throw new Error("GMAIL_SMTP_HOST must be smtp.gmail.com.");
  }

  const port = Number(config.GMAIL_SMTP_PORT);
  if (port !== 465) {
    throw new Error("GMAIL_SMTP_PORT must be 465 for secure SMTP.");
  }

  const username = config.GMAIL_SMTP_USER!.trim();
  if (!isValidEmailAddress(username)) {
    throw new Error("GMAIL_SMTP_USER must be a valid Gmail address.");
  }

  const appPassword = config.GMAIL_SMTP_APP_PASSWORD!.replace(/\s/g, "");
  if (appPassword.length !== 16) {
    throw new Error(
      "GMAIL_SMTP_APP_PASSWORD must be a 16-character Google App Password.",
    );
  }

  const fromEmail = config.GMAIL_FROM_EMAIL!.trim();
  if (!isValidEmailAddress(fromEmail)) {
    throw new Error("GMAIL_FROM_EMAIL must be a valid email address.");
  }

  return {
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: true,
      auth: { user: username, pass: appPassword },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    }),
    from: {
      name: config.GMAIL_FROM_NAME!.trim(),
      address: fromEmail,
    },
  };
}

function isValidEmailAddress(value: string): boolean {
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value);
}

function toSmtpError(error: unknown): Error {
  const code = getStringProperty(error, "code");
  const responseCode = getNumberProperty(error, "responseCode");
  console.error("Gmail SMTP delivery failed", {
    code: code ?? "unknown",
    responseCode: responseCode ?? null,
  });

  if (code === "EAUTH") {
    return new Error(
      "Gmail SMTP authentication failed. Verify the Gmail address and Google App Password.",
    );
  }
  if (code === "EENVELOPE") {
    return new Error("Gmail SMTP rejected the sender or recipient address.");
  }
  if (responseCode !== undefined && responseCode >= 400 && responseCode < 500) {
    return new Error(
      `Gmail SMTP temporarily rejected the email (SMTP ${responseCode}); retry later.`,
    );
  }
  if (
    code === "ECONNECTION" || code === "ECONNREFUSED" ||
    code === "ECONNRESET" || code === "ETIMEDOUT" ||
    code === "ESOCKET" || code === "ETLS" || code === "EDNS"
  ) {
    return new Error(
      "Could not connect securely to Gmail SMTP. Check the host, port, and network availability.",
    );
  }
  if (responseCode !== undefined && responseCode >= 500) {
    return new Error(
      `Gmail SMTP rejected the email (SMTP ${responseCode}); check the recipient and Gmail sending limits.`,
    );
  }
  return new Error(
    `Gmail SMTP delivery failed${code ? ` (${code})` : ""}.`,
  );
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

function getNumberProperty(value: unknown, key: string): number | undefined {
  const property = getProperty(value, key);
  return typeof property === "number" ? property : undefined;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
