/**
 * Tipos de bloques de contenido para páginas tipo LANDING.
 *
 * El CMS entrega estos tipos como datos estructurados.
 * El desarrollador decide cómo y dónde renderizarlos en el frontend.
 *
 * Bloques permitidos en FASE 13: heading, paragraph, highlight, bulletList.
 */

export type BlockType = 'heading' | 'paragraph' | 'highlight' | 'bulletList';

export interface HeadingBlock {
  type: 'heading';
  value: string;
}

export interface ParagraphBlock {
  type: 'paragraph';
  value: string;
}

export interface HighlightBlock {
  type: 'highlight';
  value: string;
}

export interface BulletListBlock {
  type: 'bulletList';
  /** Cada elemento de la lista como string independiente. */
  items: string[];
}

/**
 * Unión discriminante de todos los bloques posibles.
 * El campo `type` permite narrowing exhaustivo en TypeScript.
 */
export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | HighlightBlock
  | BulletListBlock;

/** Array tipado de content blocks. */
export type ContentBlocks = ContentBlock[];

/** Tipos de bloques que tienen un único valor de texto. */
export type SingleValueBlock = HeadingBlock | ParagraphBlock | HighlightBlock;
