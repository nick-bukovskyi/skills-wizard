const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
});
const dayFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
});

export function runTimeText(startedAt: string, now: Date): string {
  const started = new Date(startedAt);
  const time = timeFormat.format(started);

  if (started.toDateString() === now.toDateString()) {
    return `today at ${time}`;
  }

  return `on ${dayFormat.format(started)} at ${time}`;
}
