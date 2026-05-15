import { diffWords } from "diff";

export function compareRegulationText(previousText: string, nextText: string) {
  const diff = diffWords(previousText, nextText);
  const additions = diff.filter((part) => part.added).map((part) => part.value.trim()).filter(Boolean);
  const removals = diff.filter((part) => part.removed).map((part) => part.value.trim()).filter(Boolean);

  return {
    diff,
    impact: [
      additions.length ? `${additions.length} new obligation fragment(s) detected.` : null,
      removals.length ? `${removals.length} retired obligation fragment(s) detected.` : null,
      additions.some((item) => /shall|must|required/i.test(item))
        ? "New mandatory language increases implementation burden."
        : null
    ].filter(Boolean)
  };
}
