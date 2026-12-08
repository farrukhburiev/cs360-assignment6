import { elapsedHours } from "./time.js";

export function hoursSince(createdAt, nowText) {
  const hours = elapsedHours(createdAt, nowText);

  if (Number.isNaN(hours)) {
    return Number.NaN;
  }

  return Math.max(0, Math.floor(hours));
}

export function formatAge(hours) {
  return `${hours}h`;
}
