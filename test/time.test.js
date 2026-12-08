import assert from "node:assert/strict";
import test from "node:test";
import { hoursSince } from "../src/format.js";
import { elapsedHours } from "../src/time.js";
import { isOverdueFor } from "../src/week.js";

test("elapsedHours returns fractional hours between two timestamps", () => {
  const ninetyMinutesInHours = 1.5;
  assert.equal(
    elapsedHours("2026-11-24T10:30:00Z", "2026-11-24T12:00:00Z"),
    ninetyMinutesInHours,
  );
});

test("elapsedHours returns NaN for an invalid date", () => {
  assert.ok(Number.isNaN(elapsedHours("not-a-date", "2026-11-24T12:00:00Z")));
});

test("hoursSince rounds down and never goes below zero", () => {
  assert.equal(hoursSince("2026-11-24T10:30:00Z", "2026-11-24T12:00:00Z"), 1);
  assert.equal(hoursSince("2026-11-25T12:00:00Z", "2026-11-24T12:00:00Z"), 0);
});

test("isOverdueFor ignores done requests and invalid dates", () => {
  const old = "2026-11-20T12:00:00Z";
  const now = "2026-11-24T12:00:00Z";
  assert.equal(isOverdueFor(old, now, "open"), true);
  assert.equal(isOverdueFor(old, now, "done"), false);
  assert.equal(isOverdueFor("not-a-date", now, "open"), false);
});
