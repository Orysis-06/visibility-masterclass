
import { createClient } from "@supabase/supabase-js";

import {
  sendReminderEmail,
  sendThankYouEmail,
} from "../_shared/scheduledEmails.ts";

import type {
  RegistrationData,
  ReminderStage,
  ScheduledStage,
} from "../_shared/scheduledEmails.ts";

//............................................
// SCHEDULE
//............................................

const SCHEDULE: {
  stage: ScheduledStage;
  sendAt: string;
  expiresAt: string;
}[] = [
  {
    stage: "day1_3h",
    sendAt: "2026-12-16T16:35:00Z",
    expiresAt: "2026-12-16T16:50:00Z",
  },
  {
    stage: "day1_30m",
    sendAt: "2026-12-16T16:50:00Z",
    expiresAt: "2026-12-16T17:00:00Z",
  },
  {
    stage: "day2_3h",
    sendAt: "2026-12-17T14:00:00Z",
    expiresAt: "2026-12-17T16:25:00Z",
  },
  {
    stage: "day2_30m",
    sendAt: "2026-12-17T16:30:00Z",
    expiresAt: "2026-12-17T16:55:00Z",
  },
  {
    stage: "thank_you",
    sendAt: "2026-12-19T08:00:00Z",
    expiresAt: "2026-12-19T18:30:00Z",
  },
];

//............................................
// RESPONSE HELPER
//............................................

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

//............................................
// EDGE FUNCTION
//............................................

Deno.serve(async (req: Request) => {
  // 1. Authenticate the Cron request.

  const cronSecret = Deno.env.get("CRON_SECRET");

  if (
    !cronSecret ||
    req.headers.get("Authorization") !== `Bearer ${cronSecret}`
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  // 2. Initialise Supabase.

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { error: "Missing Supabase configuration." },
      500,
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  // 3. Identify due stages.

  const now = Date.now();

  const dueStages = SCHEDULE.filter((item) => {
    return now >= Date.parse(item.sendAt) &&
      now < Date.parse(item.expiresAt);
  });

  if (dueStages.length === 0) {
    return jsonResponse({
      message: "No scheduled emails are currently due.",
      due: 0,
    });
  }

  // 4. Retrieve registrations.

  const { data: registrations, error: registrationError } = await supabase
    .from("registrations")
    .select("id, full_name, email, phone");

  if (registrationError) {
    console.error("Registration retrieval failed:", registrationError);

    return jsonResponse(
      { error: "Could not retrieve registrations." },
      500,
    );
  }

  // 5. Delivery summary.

  const summary: Record<
    string,
    {
      sent: number;
      failed: number;
      skipped: number;
    }
  > = {};

  // 6. Process each due stage.

  for (const item of dueStages) {
    const stage = item.stage;

    summary[stage] = {
      sent: 0,
      failed: 0,
      skipped: 0,
    };

    for (const registration of (registrations ?? []) as RegistrationData[]) {
      // 7. Claim the email using the database function.

      const { data: claimed, error: claimError } = await supabase.rpc(
        "claim_scheduled_email",
        {
          p_registration_id: registration.id,
          p_stage: stage,
        },
      );

      if (claimError) {
        console.error("Email claim failed:", claimError);

        summary[stage].failed++;
        continue;
      }

      if (claimed !== true) {
        summary[stage].skipped++;
        continue;
      }

      try {
        // 8. Send the correct email.

        if (stage === "thank_you") {
          await sendThankYouEmail(registration);
        } else {
          await sendReminderEmail(registration, stage as ReminderStage);
        }

        // 9. Mark the email as sent.

        const { data: updatedRows, error: updateError } = await supabase
          .from("scheduled_email_log")
          .update({
            status: "sent",
            sent_at: new Date().toISOString(),
            error_message: null,
          })
          .eq("registration_id", registration.id)
          .eq("stage", stage)
          .select("registration_id");

        if (updateError || !updatedRows || updatedRows.length !== 1) {
          console.error(
            "Email was sent but the log update failed:",
            registration.id,
            stage,
            updateError,
          );

          // Do not automatically resend: SMTP may already have accepted it.
          summary[stage].failed++;
          continue;
        }

        summary[stage].sent++;
      } catch (error) {
        // 10. Record failed delivery.

        const errorMessage = error instanceof Error
          ? error.message
          : "Unknown delivery error.";

        console.error(
          "Email delivery failed:",
          registration.id,
          stage,
          errorMessage,
        );

        const { data: failedRows, error: failureUpdateError } = await supabase
          .from("scheduled_email_log")
          .update({
            status: "failed",
            error_message: errorMessage.slice(0, 1000),
          })
          .eq("registration_id", registration.id)
          .eq("stage", stage)
          .select("registration_id");

        if (
          failureUpdateError ||
          !failedRows ||
          failedRows.length !== 1
        ) {
          console.error(
            "Could not save failure record:",
            failureUpdateError,
          );
        }

        summary[stage].failed++;
      }
    }
  }

  return jsonResponse({
    message: "Scheduled email processing completed.",
    summary,
  });
});
