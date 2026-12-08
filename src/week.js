import { elapsedHours } from "./time.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  const hours = elapsedHours(createdAt, nowText);

  if (Number.isNaN(hours)) {
    return false;
  }

  return hours >= 24;
}
