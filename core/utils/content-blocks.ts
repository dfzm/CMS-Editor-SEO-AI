import {
  ContentBlock,
  ContentBlocks,
  BlockType,
} from '@/core/types/content-blocks';

/** Conjunto de tipos de bloque permitidos en FASE 13. */
const ALLOWED_BLOCK_TYPES = new Set<BlockType>([
  'heading',
  'paragraph',
  'highlight',
  'bulletList',
]);

/**
 * Valida y parsea un payload de content blocks.
 *
 * @throws {Error} Si el payload tiene estructura inválida o tipos desconocidos.
 *                 El mensaje es apto para responder directamente con 400.
 * @returns `ContentBlocks` validados, o `null` si el array está vacío.
 */
export function validateContentBlocks(raw: unknown): ContentBlocks | null {
  if (raw === null || raw === undefined) return null;

  if (!Array.isArray(raw)) {
    throw new Error('contentBlocks debe ser un array JSON.');
  }

  if (raw.length === 0) return null;

  const validated: ContentBlock[] = [];

  for (let i = 0; i < raw.length; i++) {
    const block = raw[i];

    if (!block || typeof block !== 'object' || Array.isArray(block)) {
      throw new Error(`Bloque [${i}]: debe ser un objeto.`);
    }

    const { type } = block as Record<string, unknown>;

    if (typeof type !== 'string') {
      throw new Error(`Bloque [${i}]: el campo "type" es obligatorio y debe ser string.`);
    }

    if (!ALLOWED_BLOCK_TYPES.has(type as BlockType)) {
      throw new Error(
        `Bloque [${i}]: tipo "${type}" no permitido. Tipos válidos: ${[...ALLOWED_BLOCK_TYPES].join(', ')}.`
      );
    }

    if (type === 'bulletList') {
      const { items } = block as Record<string, unknown>;

      if (!Array.isArray(items)) {
        throw new Error(`Bloque [${i}] (bulletList): el campo "items" debe ser un array.`);
      }

      const cleanedItems: string[] = [];
      for (let j = 0; j < items.length; j++) {
        const item = items[j];
        if (typeof item !== 'string') {
          throw new Error(`Bloque [${i}] (bulletList): items[${j}] debe ser string.`);
        }
        const trimmed = item.trim();
        if (trimmed.length > 0) {
          cleanedItems.push(trimmed);
        }
      }

      if (cleanedItems.length === 0) {
        throw new Error(`Bloque [${i}] (bulletList): debe tener al menos un item con contenido.`);
      }

      validated.push({ type: 'bulletList', items: cleanedItems });
    } else {
      const { value } = block as Record<string, unknown>;

      if (typeof value !== 'string') {
        throw new Error(`Bloque [${i}] (${type}): el campo "value" debe ser string.`);
      }

      const trimmed = value.trim();
      if (trimmed.length === 0) {
        throw new Error(`Bloque [${i}] (${type}): "value" no puede estar vacío.`);
      }

      validated.push({ type: type as 'heading' | 'paragraph' | 'highlight', value: trimmed });
    }
  }

  return validated.length > 0 ? validated : null;
}
