/** The categories each blog language uses. */
const CATEGORIES: Record<string, readonly string[]> = {
  en: ["Guides", "Comparisons", "Loyalty Programs"],
  fr: ["Guides", "Comparisons"],
  es: ["Guías", "Comparativas"],
};

const KEYS = [
  "title", "description", "publishedAt", "updatedAt", "author", "category", "tags",
  "primaryKeyword", "secondaryKeywords", "faqs", "featured", "coverImage",
];
const AUTHOR = "Harry Viennot";
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PATH = /^\/(?![/\\])[^\s\\\u0000-\u001f]*$/;

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const isTexts = (value: unknown): value is string[] => Array.isArray(value) && value.every(isText);
const isDate = (value: unknown): value is string => {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const time = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(time.getTime()) && time.toISOString().slice(0, 10) === value;
};

/**
 * What is wrong with a post's front matter: a key the blog does not know, a
 * value of the wrong kind, an author or a category that is not the blog's, a
 * cover image that is not a path. Dates are real and not after `today` (the
 * gate's run date, YYYY-MM-DD). `base` is the header of the post on the base
 * branch, when it has one: `featured` and `publishedAt` must keep its values.
 */
export function frontMatterProblems(
  data: Record<string, unknown>,
  locale: string,
  base: Record<string, unknown> | undefined,
  today: string
): string[] {
  const problems: string[] = [];
  for (const key of Object.keys(data)) {
    if (!KEYS.includes(key)) problems.push(`the key "${key}" is not one the blog uses`);
  }

  if (!isText(data.title)) problems.push("title must be text");
  if (!isText(data.description)) problems.push("description must be text");
  if (!isDate(data.publishedAt)) problems.push("publishedAt must be a date written YYYY-MM-DD, in quotes");
  else if (data.publishedAt > today) problems.push(`publishedAt ${data.publishedAt} is after today (${today})`);
  if (base?.publishedAt !== undefined && data.publishedAt !== base.publishedAt) {
    problems.push("publishedAt is history: it must keep the value the base branch has");
  }
  if (data.updatedAt !== undefined) {
    if (!isDate(data.updatedAt)) problems.push("updatedAt must be a date written YYYY-MM-DD, in quotes");
    else if (data.updatedAt > today) problems.push(`updatedAt ${data.updatedAt} is after today (${today})`);
    else if (isDate(data.publishedAt) && data.updatedAt < data.publishedAt) problems.push("updatedAt is before publishedAt");
  }
  if (data.author !== AUTHOR) problems.push(`author must be "${AUTHOR}"`);
  if (typeof data.category !== "string" || !(CATEGORIES[locale] ?? []).includes(data.category)) {
    problems.push(`category must be one of ${(CATEGORIES[locale] ?? []).join(", ")}`);
  }
  if (!isTexts(data.tags)) problems.push("tags must be a list of text");
  if (data.primaryKeyword !== undefined && !isText(data.primaryKeyword)) problems.push("primaryKeyword must be text");
  if (data.secondaryKeywords !== undefined && !isTexts(data.secondaryKeywords)) problems.push("secondaryKeywords must be a list of text");
  if (data.coverImage !== undefined && !(typeof data.coverImage === "string" && PATH.test(data.coverImage))) {
    problems.push("coverImage must be a path on this site, starting with /");
  }

  if (data.faqs !== undefined) {
    const faq = (item: unknown) => {
      const entry = item as Record<string, unknown>;
      return typeof item === "object" && item !== null && Object.keys(entry).sort().join() === "answer,question" && isText(entry.question) && isText(entry.answer);
    };
    if (!Array.isArray(data.faqs) || !data.faqs.every(faq)) problems.push("faqs must be a list of { question, answer } texts");
  }

  if (data.featured !== base?.featured) problems.push("featured is not the bot's to change: it must keep the value the base branch has");
  return problems;
}
