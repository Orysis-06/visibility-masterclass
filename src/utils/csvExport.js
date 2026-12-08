const CSV_COLUMNS = [
  ["Registration ID", (record) => record.id],
  ["Full Name", (record) => record.full_name],
  ["Email", (record) => record.email],
  ["Phone", (record) => record.phone],
  ["City", (record) => record.city],
  ["Category", (record) => record.category],
  ["Organisation", (record) => record.organisation],
  ["Social Account", (record) => record.social_account],
  ["Social Platforms", (record) => record.platforms],
  ["Main Visibility Challenge", (record) => record.challenge],
  ["Topics of Interest", (record) => record.topics],
  ["Desired Achievement", (record) => record.achievement],
  ["Attendance Preference", (record) => record.attendance],
  ["Referral Source", (record) => record.referral],
  ["Future Training Interest", (record) => record.future_training],
  ["Registered At", (record) => record.registered_at],
];

function escapeCsvCell(value) {
  const text = Array.isArray(value)
    ? value.join("; ")
    : value === null || value === undefined
      ? ""
      : String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

export function downloadRegistrationsCsv(registrations) {
  const rows = [
    CSV_COLUMNS.map(([heading]) => heading),
    ...registrations.map((record) =>
      CSV_COLUMNS.map(([, getValue]) => getValue(record))
    ),
  ];
  const contents = `\uFEFF${rows
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n")}`;
  const file = new Blob([contents], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `visibility-masterclass-registrations-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
