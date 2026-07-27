import { TIME_ZONE } from "../config.js";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getKolkataDateKey(date = new Date()) {
  const parts = dateFormatter.formatToParts(date);
  const values = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function isValidDateKey(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
