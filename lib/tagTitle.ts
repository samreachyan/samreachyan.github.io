/**
 * Turn a slugged tag key (e.g. "spring-boot") into a readable display title
 * ("Spring Boot"). Used for tag page headings and metadata.
 */
export function formatTagTitle(tag: string): string {
  return tag
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
