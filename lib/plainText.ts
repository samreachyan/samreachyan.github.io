/**
 * Turn a short summary written with light Markdown into display plain text.
 * The site renders frontmatter summaries as text (not MDX), so emphasis,
 * links, and inline code markers would otherwise show up literally.
 */
export function plainText(value: string | undefined | null): string {
  if (!value) return ''

  return value
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}
