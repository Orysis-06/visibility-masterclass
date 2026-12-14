// import { attendanceOptions } from "../constants/formOptions";
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigurationError,
} from "../lib/supabaseClient";

const REGISTRATION_COLUMNS = [
  "id",
  "full_name",
  "email",
  "phone",
  "city",
  "category",
  "organisation",
  "social_account",
  "platforms",
  "challenge",
  "topics",
  "achievement",
  "attendance",
  "referral",
  "future_training",
  "registered_at",
].join(", ");

// const EVENT_TIME_ZONE = "Africa/Johannesburg";
const EVENT_SLUG = "visibility-masterclass-2026";
const EXPORT_PAGE_SIZE = 500;
let eventIdRequest;

function getClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigurationError);
  }
  return supabase;
}

function escapeLikeValue(value) {
  return value.replace(/[\\%_"]/g, (character) => `\\${character}`);
}

function getFilterDate(date, inclusiveEnd = false) {
  const parsed = new Date(`${date}T00:00:00+02:00`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Choose a valid registration date.");
  }
  if (inclusiveEnd) parsed.setUTCDate(parsed.getUTCDate() + 1);
  return parsed.toISOString();
}

function buildRegistrationQuery(client, eventId, filters = {}) {
  let query = client
    .from("registrations")
    .select(REGISTRATION_COLUMNS, { count: "exact" })
    .eq("event_id", eventId);

  const search = filters.search?.trim();
  if (search) {
    const pattern = `"%${escapeLikeValue(search)}%"`;
    query = query.or(
      `full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`,
    );
  }

  if (filters.category) query = query.eq("category", filters.category);
  if (filters.city?.trim()) {
    query = query.ilike("city", `%${escapeLikeValue(filters.city.trim())}%`);
  }
  if (filters.attendance) query = query.eq("attendance", filters.attendance);
  if (filters.dateFrom) {
    query = query.gte("registered_at", getFilterDate(filters.dateFrom));
  }
  if (filters.dateTo) {
    query = query.lt("registered_at", getFilterDate(filters.dateTo, true));
  }

  return query;
}

function throwQueryError(error, fallback) {
  if (error) {
    console.error(fallback, error);
    throw new Error(fallback);
  }
}

async function getEventId(client) {
  if (!eventIdRequest) {
    eventIdRequest = client
      .from("events")
      .select("id")
      .eq("slug", EVENT_SLUG)
      .single()
      .then(({ data, error }) => {
        throwQueryError(error, "Unable to find the masterclass event.");
        if (!data) throw new Error("Unable to find the masterclass event.");
        return data.id;
      })
      .catch((error) => {
        eventIdRequest = undefined;
        throw error;
      });
  }
  return eventIdRequest;
}

/*
function getEventDayStart(now = new Date()) {
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(
    dateParts.map(({ type, value }) => [type, value]),
  );
  return new Date(
    `${values.year}-${values.month}-${values.day}T00:00:00+02:00`,
  ).toISOString();
}

export async function fetchDashboardSummary() {
  const client = getClient();
  const eventId = await getEventId(client);
  const lastSevenDaysStart = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const todayStart = getEventDayStart();

  const countRegistrations = () =>
    client
      .from("registrations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", eventId);

  const [total, today, lastSevenDays, ...attendanceResults] = await Promise.all([
    countRegistrations(),
    countRegistrations().gte("registered_at", todayStart),
    countRegistrations().gte("registered_at", lastSevenDaysStart),
    ...attendanceOptions.map((preference) =>
      countRegistrations().eq("attendance", preference)
    ),
  ]);

  throwQueryError(total.error, "Unable to load the registration total.");
  throwQueryError(today.error, "Unable to load today's registration total.");
  throwQueryError(
    lastSevenDays.error,
    "Unable to load the last seven days' registration total.",
  );
  attendanceResults.forEach((result) => {
    throwQueryError(result.error, "Unable to load attendance totals.");
  });

  return {
    total: total.count ?? 0,
    today: today.count ?? 0,
    lastSevenDays: lastSevenDays.count ?? 0,
    attendance: attendanceOptions.map((preference, index) => ({
      preference,
      count: attendanceResults[index].count ?? 0,
    })),
  };
}
*/

export async function fetchRegistrations({
  filters,
  page,
  pageSize,
}) {
  const client = getClient();
  const start = (page - 1) * pageSize;
  const eventId = await getEventId(client);
  const query = buildRegistrationQuery(client, eventId, filters);
  const { data, error, count } = await query
    .order("registered_at", { ascending: filters.sort === "oldest" })
    .order("id", { ascending: true })
    .range(start, start + pageSize - 1);

  throwQueryError(error, "Unable to load registrations. Please try again.");

  return { registrations: data ?? [], total: count ?? 0 };
}

export async function fetchRegistrationsForExport(filters) {
  const client = getClient();
  const registrations = [];
  let total = 0;
  let offset = 0;
  const eventId = await getEventId(client);

  do {
    const query = buildRegistrationQuery(client, eventId, filters);
    const { data, error, count } = await query
      .order("registered_at", { ascending: filters.sort === "oldest" })
      .order("id", { ascending: true })
      .range(offset, offset + EXPORT_PAGE_SIZE - 1);

    throwQueryError(error, "Unable to export registrations. Please try again.");
    if (offset === 0) total = count ?? 0;
    registrations.push(...(data ?? []));
    offset += EXPORT_PAGE_SIZE;
  } while (offset < total && registrations.length < total);

  return registrations;
}
