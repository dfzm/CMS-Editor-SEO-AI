'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Copy, Trash2, Image as ImageIcon, Eye, X } from 'lucide-react';
import { toast } from 'sonner';

import MediaCard, { MediaItem } from '@/web/components/cms/MediaCard';

export default function MediaDashboard() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/cms/media');
      if (!res.ok) throw new Error('Error cargando medios');
      const data = await res.json();
      setMedia(data.media || []);
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudieron cargar las imágenes');
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const uploadFile = async (file: File) => {
    if (file.size > 1024 * 1024) {
      toast.error('El archivo excede el límite de 1 MB');
      return;
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);

    try {
      const res = await fetch('/api/cms/media', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error subiendo imagen');
      }

      toast.success('Imagen subida correctamente');
      await fetchMedia();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta imagen permanentemente?')) return;

    try {
      const res = await fetch('/api/cms/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error eliminando imagen');
      }

      toast.success('Imagen eliminada permanentemente');
      await fetchMedia();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copiada al portapapeles');
  };

  const totalSize = media.reduce((acc, curr) => acc + curr.sizeBytes, 0);
  const sizeMB = (totalSize / (1024 * 1024)).toFixed(2);
  const progressPercent = Math.min((totalSize / (100 * 1024 * 1024)) * 100, 100);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gestión de Medios</h1>
        <p className="text-muted-foreground mt-1">Sube y administra las imágenes de tu proyecto.</p>
      </div>
      
      {/* Upload Zone & Quota */}
      <div className="grid md:grid-cols-3 gap-6">
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`md:col-span-2 relative flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl transition-all duration-200 bg-card ${
            isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border hover:bg-muted/50'
          } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            accept="image/jpeg, image/png, image/webp, image/avif" 
            onChange={handleUpload}
            disabled={isUploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center text-center">
            <div className={`p-4 rounded-full mb-4 ${isDragging ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold mb-1">
              {isUploading ? 'Subiendo archivo...' : 'Haz clic o arrastra una imagen'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Formatos permitidos: JPG, PNG, WEBP, AVIF. (Máximo 1 MB).
            </p>
            <button className="h-10 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md font-medium text-sm disabled:opacity-50 inline-flex items-center gap-2 pointer-events-none">
              Seleccionar archivo
            </button>
          </div>
        </div>

        {/* Quota Indicator */}
        <div className="bg-card border rounded-xl p-6 flex flex-col justify-center">
          <h3 className="font-semibold text-lg flex items-center gap-2 mb-4">
            <ImageIcon className="w-5 h-5 text-muted-foreground" />
            Uso de Almacenamiento
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ocupado</span>
              <span className="font-medium">{sizeMB} MB / 100 MB</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${progressPercent > 80 ? 'bg-destructive' : 'bg-primary'}`} 
                style={{ width: `${Math.max(progressPercent, 1)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {media.length} archivos en total.
            </p>
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          Galería
          <span className="bg-muted px-2.5 py-0.5 rounded-full text-sm font-medium border text-muted-foreground">
            {media.length}
          </span>
        </h3>
        
        {media.length === 0 ? (
          <div className="border rounded-xl bg-card p-12 text-center flex flex-col items-center justify-center">
            <ImageIcon className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">No hay imágenes subidas aún.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <AnimatePresence>
              {media.map((item, index) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  index={index}
                  onClick={() => setPreviewImage(item.url)}
                  actions={
                    <>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setPreviewImage(item.url); }}
                        title="Ver imagen"
                        className="p-2.5 bg-white/20 hover:bg-white/40 text-white rounded-full transition-colors backdrop-blur-md"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleCopy(item.url); }}
                        title="Copiar URL"
                        className="p-2.5 bg-white/20 hover:bg-white/40 text-white rounded-full transition-colors backdrop-blur-md"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                        title="Eliminar imagen"
                        className="p-2.5 bg-destructive/80 hover:bg-destructive text-white rounded-full transition-colors backdrop-blur-md"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  }
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <button 
              onClick={() => setPreviewImage(null)}
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              src={previewImage}
              alt="Preview full size"
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
