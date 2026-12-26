export function makeSiteSettings<T>(settings: T): T {
  return settings;
}

export function sanitizeHtmlAttribute(value?: string | null): string {
  if (!value) return "";
  return String(value).replace(/"/g, "&quot;");
}
