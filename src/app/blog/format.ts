// No Node imports here: the blog list and the editor use these in the browser too.

// Dates are plain YYYY-MM-DD; read them as UTC so a post never slips into the previous day.
function toDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

export function formatDate(iso: string) {
  return toDate(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function formatMonth(iso: string) {
  return toDate(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function readingTime(body: string) {
  const words = body.split(/\s+/).filter(Boolean).length;
  // An unwritten post still says 1 minute, so the list never has a gap.
  return `${Math.max(1, Math.round(words / 230))} minute read`;
}
