'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Save, Layers } from 'lucide-react';
import type { ContentBlock, BlockType, BulletListBlock } from '@/core/types/content-blocks';

type Props = {
  pageId: string;
  initialBlocks: ContentBlock[] | null;
};

const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  heading: 'Encabezado',
  paragraph: 'Párrafo',
  highlight: 'Destacado',
  bulletList: 'Lista',
};

const BLOCK_TYPE_OPTIONS: BlockType[] = ['heading', 'paragraph', 'highlight', 'bulletList'];

type LocalBlock =
  | { type: 'heading' | 'paragraph' | 'highlight'; value: string }
  | { type: 'bulletList'; items: string[] };

function createEmptyBlock(type: BlockType): LocalBlock {
  if (type === 'bulletList') return { type: 'bulletList', items: [''] };
  return { type, value: '' };
}

export default function ContentBlocksEditor({ pageId, initialBlocks }: Props) {
  const [blocks, setBlocks] = useState<LocalBlock[]>(
    (initialBlocks as LocalBlock[] | null) ?? []
  );
  const [newBlockType, setNewBlockType] = useState<BlockType>('heading');
  const [saving, setSaving] = useState(false);

  // ── Añadir bloque ────────────────────────────────────────────────
  const addBlock = () => {
    setBlocks((prev) => [...prev, createEmptyBlock(newBlockType)]);
  };

  // ── Actualizar valor de bloque de texto simple ───────────────────
  const updateBlockValue = (index: number, value: string) => {
    setBlocks((prev) =>
      prev.map((b, i) => {
        if (i !== index || b.type === 'bulletList') return b;
        return { ...b, value };
      })
    );
  };

  // ── Gestión de items en bulletList ──────────────────────────────
  const updateBulletItem = (blockIndex: number, itemIndex: number, value: string) => {
    setBlocks((prev) =>
      prev.map((b, i) => {
        if (i !== blockIndex || b.type !== 'bulletList') return b;
        const items = [...b.items];
        items[itemIndex] = value;
        return { ...b, items };
      })
    );
  };

  const addBulletItem = (blockIndex: number) => {
    setBlocks((prev) =>
      prev.map((b, i) => {
        if (i !== blockIndex || b.type !== 'bulletList') return b;
        return { ...b, items: [...b.items, ''] };
      })
    );
  };

  const removeBulletItem = (blockIndex: number, itemIndex: number) => {
    setBlocks((prev) =>
      prev.map((b, i) => {
        if (i !== blockIndex || b.type !== 'bulletList') return b;
        const items = b.items.filter((_, j) => j !== itemIndex);
        return { ...b, items: items.length > 0 ? items : [''] };
      })
    );
  };

  // ── Eliminar bloque ──────────────────────────────────────────────
  const removeBlock = (index: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Guardar ──────────────────────────────────────────────────────
  const saveBlocks = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/cms/pages/${pageId}/blocks`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentBlocks: blocks.length > 0 ? blocks : null }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Error al guardar');

      toast.success('Bloques guardados correctamente');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold">Bloques de Contenido</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          {blocks.length} {blocks.length === 1 ? 'bloque' : 'bloques'}
        </span>
      </div>

      <div className="p-6 space-y-4">
        {/* Lista de bloques existentes */}
        {blocks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Esta landing no tiene bloques todavía. Añade uno debajo.
          </p>
        ) : (
          <div className="space-y-3">
            {blocks.map((block, index) => (
              <div
                key={index}
                className="border rounded-lg p-4 space-y-3 bg-background relative"
              >
                {/* Tipo badge + botón eliminar */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wide">
                    {BLOCK_TYPE_LABELS[block.type]}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBlock(index)}
                    className="p-1 rounded hover:bg-destructive/10 hover:text-destructive transition-colors"
                    aria-label={`Eliminar bloque ${index + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Editor según tipo */}
                {block.type === 'bulletList' ? (
                  <div className="space-y-2">
                    {(block as BulletListBlock).items.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex gap-2 items-center">
                        <span className="text-muted-foreground text-sm">•</span>
                        <input
                          value={item}
                          onChange={(e) => updateBulletItem(index, itemIdx, e.target.value)}
                          placeholder={`Item ${itemIdx + 1}`}
                          className="flex-1 h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => removeBulletItem(index, itemIdx)}
                          className="p-1 rounded hover:bg-destructive/10 hover:text-destructive transition-colors"
                          aria-label="Eliminar item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addBulletItem(index)}
                      className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
                    >
                      <Plus className="w-3 h-3" />
                      Añadir item
                    </button>
                  </div>
                ) : block.type === 'paragraph' ? (
                  <textarea
                    value={block.value}
                    onChange={(e) => updateBlockValue(index, e.target.value)}
                    placeholder="Escribe el contenido del párrafo..."
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors resize-none"
                  />
                ) : (
                  <input
                    value={block.value}
                    onChange={(e) => updateBlockValue(index, e.target.value)}
                    placeholder={
                      block.type === 'heading'
                        ? 'Escribe el encabezado...'
                        : 'Escribe el texto destacado...'
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Añadir nuevo bloque */}
        <div className="border-t pt-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Añadir bloque</p>
          <div className="flex gap-2">
            <select
              value={newBlockType}
              onChange={(e) => setNewBlockType(e.target.value as BlockType)}
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
            >
              {BLOCK_TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {BLOCK_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addBlock}
              className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Añadir
            </button>
          </div>
        </div>

        {/* Guardar */}
        <div className="pt-2">
          <button
            type="button"
            onClick={saveBlocks}
            disabled={saving}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Guardando...' : 'Guardar Bloques'}
          </button>
        </div>
      </div>
    </div>
  );
}
