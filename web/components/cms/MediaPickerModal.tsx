'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image as ImageIcon, Loader2 } from 'lucide-react';
import MediaCard, { MediaItem } from './MediaCard';

interface MediaPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (media: MediaItem) => void;
}

export default function MediaPickerModal({ open, onOpenChange, onSelect }: MediaPickerModalProps) {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    if (open && !hasFetched) {
      const fetchMedia = async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await fetch('/api/cms/media');
          if (!res.ok) throw new Error('Error cargando medios');
          const data = await res.json();
          setMedia(data.media || []);
          setHasFetched(true);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      
      fetchMedia();
    }
  }, [open, hasFetched]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative bg-background border rounded-xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Seleccionar Imagen</h2>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground gap-3">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p>Cargando galería...</p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-48 text-destructive gap-3 bg-destructive/10 rounded-xl">
                  <p className="font-medium">{error}</p>
                </div>
              ) : media.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground gap-3 border-2 border-dashed rounded-xl">
                  <ImageIcon className="w-8 h-8 opacity-50" />
                  <p>No hay imágenes disponibles.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {media.map((item, index) => (
                    <MediaCard
                      key={item.id}
                      item={item}
                      index={index}
                      onClick={() => onSelect(item)}
                      actions={
                        <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full font-medium text-sm shadow-lg pointer-events-none">
                          Seleccionar
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
