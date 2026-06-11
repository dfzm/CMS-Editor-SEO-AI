/**
 * Utilidades puras para analítica de contenido.
 * Desacopladas de React y base de datos para máxima reutilización.
 */

/**
 * Realiza una limpieza básica de la sintaxis Markdown
 * para evitar que símbolos como #, *, -, o URLs inflen el conteo de palabras.
 */
export function stripMarkdown(markdown: string): string {
  if (!markdown) return '';
  return markdown
    // Eliminar headers (# Título)
    .replace(/^#{1,6}\s+/gm, '')
    // Extraer texto de links e imágenes (![alt](url) o [text](url) -> alt/text)
    .replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
    // Eliminar negritas e itálicas (**texto** -> texto)
    .replace(/([*_]{1,3})(\S.*?\S?)\1/g, '$2')
    // Eliminar blockquotes (> cita)
    .replace(/^\s*>\s+/gm, '')
    // Eliminar marcadores de listas desordenadas (- item, * item)
    .replace(/^\s*[-*+]\s+/gm, '')
    // Eliminar marcadores de listas ordenadas (1. item)
    .replace(/^\s*\d+\.\s+/gm, '')
    // Eliminar backticks de código en línea o bloques (```código``` -> código)
    .replace(/`{1,3}/g, '')
    // Eliminar reglas horizontales (---, ***)
    .replace(/^[-*_]{3,}\s*$/gm, '');
}

/**
 * Cuenta las palabras reales en un texto, ignorando símbolos markdown básicos.
 */
export function getWordCount(text: string): number {
  if (!text) return 0;
  const cleanText = stripMarkdown(text);
  const words = cleanText.trim().split(/\s+/).filter(word => word.length > 0);
  return words.length;
}

/**
 * Estima el tiempo de lectura en minutos basado en un promedio de palabras por minuto.
 */
export function getReadingTime(wordCount: number, wordsPerMinute: number = 200): number {
  if (wordCount === 0) return 0;
  return Math.ceil(wordCount / wordsPerMinute);
}

/**
 * Verifica si el contenido se considera 'Thin Content' (bajo para SEO orgánico).
 */
export function isThinContent(wordCount: number, threshold: number = 300): boolean {
  if (wordCount === 0) return false; // Evitar alarma en campo vacío
  return wordCount > 0 && wordCount < threshold;
}

/**
 * Cuenta los caracteres exactos de un texto.
 */
export function getCharacterCount(text: string): number {
  if (!text) return 0;
  return text.length;
}
