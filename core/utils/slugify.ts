/**
 * Centralized utility to generate URL-friendly slugs.
 * Converts to lowercase, removes accents, special characters, and replaces spaces with hyphens.
 */
export function slugify(text: string): string {
  if (!text) return '';
  
  return text
    .toString()
    .normalize('NFD')                   // Normalize to decomposed form
    .replace(/[\u0300-\u036f]/g, '')    // Remove accents/diacritics
    .toLowerCase()                      // Convert to lowercase
    .trim()                             // Remove whitespace from both ends
    .replace(/\s+/g, '-')               // Replace spaces with -
    .replace(/[^\w-]+/g, '')            // Remove all non-word chars
    .replace(/--+/g, '-');              // Replace multiple - with single -
}
