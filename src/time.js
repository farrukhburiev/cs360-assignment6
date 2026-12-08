const MS_PER_HOUR = 60 * 60 * 1000;

export function elapsedHours(startText, endText) {
  const start = new Date(startText).getTime();
  const end = new Date(endText).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return Number.NaN;
  }

  return (end - start) / MS_PER_HOUR;
}
