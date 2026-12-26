export function makeSiteSettings<T>(settings: T): T {
  return settings;
}

export function sanitizeHtmlAttribute(value: string): string {
  return value.replace(/"/g, "&quot;");
}

export function renderHeadCustomCode(): string {
  return "";
}

export function BodyCustomCode() {
  return null;
}
