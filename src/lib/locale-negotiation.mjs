const supported = ["ko", "en", "zh", "ja", "th"];

export function negotiateLocale(acceptLanguage, fallback = "ko") {
  const choices = String(acceptLanguage ?? "").split(",").map((entry, index) => {
    const [tagPart, ...params] = entry.trim().split(";");
    const q = Number(params.find((value) => value.trim().startsWith("q="))?.trim().slice(2) ?? 1);
    return { tag: tagPart.toLowerCase(), q: Number.isFinite(q) ? q : 0, index };
  }).filter((item) => item.tag && item.q > 0).sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { tag } of choices) {
    const normalized = tag.replaceAll("_", "-");
    if (normalized.startsWith("zh")) return "zh";
    const base = normalized.split("-")[0];
    if (supported.includes(base)) return base;
  }
  return supported.includes(fallback) ? fallback : "ko";
}
