import nodemailer from "npm:nodemailer@9.1.1";

//............................................
// TYPES
//............................................

const GOOGLE_MEET_LINK = "https://meet.google.com/sax-rvhm-uwh";
// const GOOGLE_MEET_LINK_DAY2 = https://meet.google.com/mgy-yfir-kne;

export type RegistrationData = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
};

export type ReminderStage = "day1_5h" | "day1_3h" | "day1_30m" | "day2_3h" | "day2_30m";

export type ScheduledStage = ReminderStage | "thank_you";

export type NotificationResult = {
  status: "sent";
  providerMessageId: string | null;
};

//............................................
// EMAIL CONTENT
//............................................

const REMINDER_COPY: Record<
  ReminderStage,
  {
    subject: string;
    headline: string;
    when: string;
  }
> = {
    day1_5h: {
    subject: "Starting in 5 hours: The Visibility Masterclass – Day 5",
    headline: "Day 1 starts in about 5 hours",
    when: "16 December 2026, 19:00–20:00 CAT",
    },
  day1_3h: {
    subject: "Starting in 3 hours: The Visibility Masterclass – Day 1",
    headline: "Day 1 starts in about 3 hours",
    when: "16 December 2026, 19:00–20:00 CAT",
  },
  day1_30m: {
    subject: "Starting in 30 minutes: The Visibility Masterclass – Day 1",
    headline: "Day 1 starts in about 30 minutes",
    when: "16 December 2026, 19:00–20:00 CAT",
  },
  day2_3h: {
    subject: "Starting in 3 hours: The Visibility Masterclass - Day 2",
    headline: "Day 2 starts in about 3 hours",
    when: "17 December 2026, 19:00-20:00 CAT",
  },
  day2_30m: {
    subject: "Starting in 30 minutes: The Visibility Masterclass - Day 2",
    headline: "Day 2 starts in about 30 minutes",
    when: "17 December 2026, 19:00-20:00 CAT",
  },
};

//.........................................
// HTML UTILITIES
//.........................................

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function emailShell(body: string): string {
  return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0"
            </head>

            <body style="
                margin:0; 
                padding:24px; 
                background:#f4f6fa; 
                font-family: Arial,sans-serif;
                color:#121126;
            ">
            <div style="
                max-width:640px;
                margin:auto;
                background:#ffffff;
                border-radius:8px;
                overflow:hidden;
            ">
            <div style=" background:#062971; padding:28px; color:#ffffff;">
            <h1 style="margin:0; font-size; 24px">
                The Visibility Masterclass
            </h1>
            <p style="
                margin: 8px 0 0;
                color:#f6c004;
                font-weight:bold;
            ">
               Learn. Position. Grow.
            </p>
            </div>
            
            <div style="padding:28px; line-height:1.7"> ${body} </div>
            <div style="
                background:#f4f6fa; 
                padding:18px 28px; 
                font-size: 12px; 
                color:#666; 
                text-align: center;
            "> 
                The Visibility Masterclass Team 
            </div>

            </div>
            </body>
            </html>
    `;
}

//.........................................
// GMAIL SMTP CONFIGURATION
//.........................................

function createGmailTransport() {
  const host = Deno.env.get("GMAIL_SMTP_HOST");
  const port = Number(Deno.env.get("GMAIL_SMTP_PORT"));
  const user = Deno.env.get("GMAIL_SMTP_USER");

  const appPassword = Deno.env
    .get("GMAIL_SMTP_APP_PASSWORD")
    ?.replace(/\s/g, "");

  const fromEmail = Deno.env.get("GMAIL_FROM_EMAIL");
  const fromName = Deno.env.get("GMAIL_FROM_NAME");

  if (
    host !== "smtp.gmail.com" ||
    port !== 465 ||
    !user ||
    !appPassword ||
    appPassword.length !== 16 ||
    !fromEmail ||
    !fromName
  ) {
    throw new Error("Gmail SMTP configuration is invalid.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: true,
    auth: { user, pass: appPassword },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
  });

  return {
    transporter,
    from: {
      name: fromName,
      address: fromEmail,
    },
  };
}

//.........................................
// GENERIC HTML EMAIL SENDER
//.........................................

async function sendHtmlEmail(
  to: string,
  subject: string,
  html: string,
): Promise<NotificationResult> {
  const { transporter, from } = createGmailTransport();

  try {
    const result = await transporter.sendMail({
      from,
      to,
      subject,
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
    console.error("SMTP delivery error:", error);

    throw error instanceof Error
      ? error
      : new Error("Unknown SMTP delivery error.");
  } finally {
    transporter.close();
  }
}

//.........................................
// REMINDER EMAIL
//.........................................

export async function sendReminderEmail(
  registration: RegistrationData,
  stage: ReminderStage,
): Promise<NotificationResult> {
  const copy = REMINDER_COPY[stage];
  const meetlink = GOOGLE_MEET_LINK;
  const safeLink = escapeHtml(meetlink);

  const html = emailShell(`
        <p>
            Hello ${escapeHtml(registration.full_name)},
        </p>

        <p>
            <strong>${copy.headline}</strong>
        </p>
        
        <p>
            The Visibility Masterclass is almost here.
            We are looking forward to having you with us.
        </p>

        <p>
            <strong>When:</strong>${copy.when}<br>
            <strong>Where:</strong> Online via Google Meet
        </p>

        <div style="margin: 26px 0; text-align:center">
            <a href="${safeLink}" style="
                display:inline-block;
                background:#f6c004;
                color:#121126;
                padding: 14px 26px;
                border-radius:6px;
                text-decoration:none;
                font-weight:bold;
            "
            >
                Join on Google Meet
            </a>
            </div>

            <p>
                Alternatively, copy this link into your browser:
            </p>

            <p>
                <a href="${safeLink}">${safeLink}></a>
            </p>

            <p>
                Please join a few minutes early. We look forward to seeing you!
            </p>
        `);

  return sendHtmlEmail(registration.email, copy.subject, html);
}

//.........................................
// THANK-YOU EMAIL
//.........................................

export async function sendThankYouEmail(
  registration: RegistrationData,
): Promise<NotificationResult> {
  const html = emailShell(`
      <p>
        Hello ${escapeHtml(registration.full_name)},
      </p>

      <p>
        Thank you for being part of <strong>The Visibility Masterclass</strong>
      <p/>

      <p>
      We hope the sessions gave you valuable insights
      to help you learn, position and grow your visibility.
    </p>

    <p>
      We would love to hear about your experience.
      Simply reply to this email and share your feedback.
    </p>

    <p>
      Thank you for making the masterclass worthwhile.
    </p>

    <p>
      Warm regards,<br>
      <strong>The Visibility Masterclass Team</strong>
    </p>
    `);

  return sendHtmlEmail(
    registration.email,
    "Thank you for being part of The Visibility Masterclass",
    html,
  );
}
