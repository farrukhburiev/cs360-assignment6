import { formatAge, hoursSince } from "./format.js";
import {
  DEFAULT_STATUS_LABEL,
  HIGH_PRIORITY_AFTER_HOURS,
  MEDIUM_PRIORITY_AFTER_HOURS,
  PRIORITY,
  PRIORITY_RANK,
  STATUS_LABEL,
  STATUS_RANK,
} from "./policy.js";
import { isOverdueFor } from "./week.js";

function statusLabel(status) {
  return Object.hasOwn(STATUS_LABEL, status)
    ? STATUS_LABEL[status]
    : DEFAULT_STATUS_LABEL;
}

function isHighPriority(request, ageHours) {
  return request.impact === "high" || ageHours >= HIGH_PRIORITY_AFTER_HOURS;
}

function isMediumPriority(request, ageHours) {
  return request.impact === "medium" || ageHours >= MEDIUM_PRIORITY_AFTER_HOURS;
}

function priorityFor(request, ageHours) {
  if (isHighPriority(request, ageHours)) {
    return PRIORITY.high;
  }
  if (isMediumPriority(request, ageHours)) {
    return PRIORITY.medium;
  }
  return PRIORITY.low;
}

function toReportRow(request, nowText) {
  const ageHours = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(ageHours)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }

  const priority = priorityFor(request, ageHours);

  return {
    id: request.id,
    priority,
    priorityRank: PRIORITY_RANK[priority],
    age: ageHours,
    status: request.status,
    title: request.title,
  };
}

// Highest priority first, then oldest first, then by workflow status.
function compareRows(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANK[left.status] - STATUS_RANK[right.status];
}

function countRequests(requests, nowText) {
  const statusCounts = Object.fromEntries(
    Object.keys(STATUS_RANK).map((status) => [status, 0]),
  );
  let overdue = 0;

  for (const request of requests) {
    if (Object.hasOwn(statusCounts, request.status)) {
      statusCounts[request.status] += 1;
    }
    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      overdue += 1;
    }
  }

  return { total: requests.length, statusCounts, overdue };
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const rows = requests.map((request) => toReportRow(request, nowText));
  const { total, statusCounts, overdue } = countRequests(requests, nowText);

  rows.sort(compareRows);

  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${total}\n`;
  reportText += `Open: ${statusCounts.open}\n`;
  reportText += `In progress: ${statusCounts["in-progress"]}\n`;
  reportText += `Blocked: ${statusCounts.blocked}\n`;
  reportText += `Review: ${statusCounts.review}\n`;
  reportText += `Done: ${statusCounts.done}\n`;
  reportText += `Overdue: ${overdue}\n`;
  reportText += "--\n";

  for (const row of rows) {
    reportText += [
      row.id,
      row.priority,
      statusLabel(row.status),
      formatAge(row.age),
      row.title,
    ].join(" | ");
    reportText += "\n";
  }

  return reportText.trimEnd();
}
