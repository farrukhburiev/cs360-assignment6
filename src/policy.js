// Maintenance policy: every business rule value used by the report lives here.

// A request that is not done becomes overdue after this many hours.
export const OVERDUE_AFTER_HOURS = 24;

// Any request this old is escalated to HIGH priority regardless of impact.
export const HIGH_PRIORITY_AFTER_HOURS = 72;

// Any request this old is at least MEDIUM priority.
export const MEDIUM_PRIORITY_AFTER_HOURS = 24;

export const PRIORITY = Object.freeze({
  high: "HIGH",
  medium: "MEDIUM",
  low: "LOW",
});

// Higher rank sorts first.
export const PRIORITY_RANK = Object.freeze({
  [PRIORITY.high]: 3,
  [PRIORITY.medium]: 2,
  [PRIORITY.low]: 1,
});

// Lower rank sorts first when priority and age are equal.
export const STATUS_RANK = Object.freeze({
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
});

export const STATUS_LABEL = Object.freeze({
  open: "Open",
  "in-progress": "In progress",
  blocked: "Blocked",
  review: "Review",
  done: "Done",
});

// Label shown for a status that is not listed above.
export const DEFAULT_STATUS_LABEL = STATUS_LABEL.open;
