// Content dates (frontmatter `2025-01-15`) are UTC midnight. Format them in UTC, or a build in a time zone west of
// UTC prints the day before.
export function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
