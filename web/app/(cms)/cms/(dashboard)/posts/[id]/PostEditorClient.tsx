'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Save, Trash2, ArrowLeft, Image as ImageIcon, FileText, Settings, Webhook, ExternalLink, AlertTriangle, Clock, Folder } from 'lucide-react';
import Link from 'next/link';
import MediaPickerModal from '@/web/components/cms/MediaPickerModal';
import { getWordCount, getReadingTime, isThinContent, getCharacterCount } from '@/core/utils/content-metrics';

export default function PostEditorClient({
  id,
  initialData,
  categories
}: {
  id: string;
  initialData?: any;
  categories: any[];
}) {
  const router = useRouter();
  const isNew = id === 'new';
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    content: initialData?.content || '',
    excerpt: initialData?.excerpt || '',
    featuredImage: initialData?.featuredImage || '',
    published: initialData?.published || false,
    categoryId: initialData?.categoryId || ''
  });
  
  const [seoInfo, setSeoInfo] = useState({
    metaTitle: initialData?.seo?.metaTitle || '',
    metaDescription: initialData?.seo?.metaDescription || '',
    canonical: initialData?.seo?.canonical || '',
    noIndex: initialData?.seo?.noIndex || false
  });

  const wordCount = useMemo(() => getWordCount(formData.content), [formData.content]);
  const readingTime = useMemo(() => getReadingTime(wordCount), [wordCount]);
  const thinContent = useMemo(() => isThinContent(wordCount), [wordCount]);
  const excerptCount = useMemo(() => getCharacterCount(formData.excerpt), [formData.excerpt]);

  // Removido el useEffect de fetch lateral, los datos vienen server-side.

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const url = isNew ? '/api/posts' : `/api/posts/${id}`;
    const method = isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, seoInfo })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error guardando');
      
      toast.success(isNew ? 'Post creado correctamente' : 'Post actualizado correctamente');
      router.push('/cms/posts');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('¿Seguro de eliminar este post permanentemente?')) return;
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error eliminando');
      }
      toast.success('Post eliminado correctamente');
      router.push('/cms/posts');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  };



  return (
    <div className="max-w-6xl mx-auto pb-32">
      <div className="flex items-center gap-4 mb-8">
        <Link 
          href="/cms/posts"
          className="p-2 hover:bg-muted rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{isNew ? 'Crear Nuevo Post' : 'Editar Post'}</h1>
          <p className="text-muted-foreground mt-1">Completa la información del artículo para tu blog.</p>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/15 text-destructive font-medium p-4 rounded-lg mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        
        {/* Main Column - Content */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Contenido Principal</h2>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Título *</label>
                <input 
                  type="text" 
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  placeholder="Ej: Lanzamiento de la nueva versión v2.0"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Slug (URL) *</label>
                <input 
                  type="text" 
                  required
                  value={formData.slug}
                  onChange={e => setFormData({ ...formData, slug: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors font-mono"
                  placeholder="ej-lanzamiento-v2"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium leading-none">Resumen (Excerpt)</label>
                  <span className={`text-xs ${excerptCount > 160 ? 'text-amber-500 font-medium' : 'text-muted-foreground'}`}>
                    {excerptCount} / 160 caracteres
                  </span>
                </div>
                <textarea 
                  value={formData.excerpt}
                  onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                  rows={3}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  placeholder="Breve resumen que aparece en la lista de artículos..."
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium leading-none">Contenido (Markdown) *</label>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">Admite Markdown</span>
                </div>
                <textarea 
                  required
                  value={formData.content}
                  onChange={e => setFormData({ ...formData, content: e.target.value })}
                  rows={20}
                  className="flex min-h-[400px] w-full rounded-md border border-input bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors font-mono resize-y"
                  placeholder="# Título Principal&#10;&#10;Escribe tu artículo aquí usando Markdown..."
                />
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{wordCount} palabras</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {readingTime} min de lectura
                    </span>
                  </div>
                  {thinContent && formData.content.trim().length > 0 && (
                    <span className="flex items-center gap-1.5 text-xs text-amber-500 font-medium">
                      <AlertTriangle className="w-3 h-3" />
                      Thin content (recomendado &gt; 300 palabras)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Column - Settings & Media */}
        <div className="space-y-8">
          
          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <Folder className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Categoría</h2>
            </div>
            <div className="p-6">
              <label className="text-sm font-medium leading-none mb-2 block">Seleccionar categoría (Opcional)</label>
              <select
                value={formData.categoryId || ''}
                onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
              >
                <option value="">Sin categoría</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <Webhook className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Publicación</h2>
            </div>
            <div className="p-6">
              <label className="flex items-center justify-between cursor-pointer group bg-muted/50 p-4 rounded-lg border hover:bg-muted transition-colors">
                <div className="space-y-0.5">
                  <span className="text-sm font-medium">Estado del Post</span>
                  <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                    {formData.published ? 'Visible para todos' : 'Oculto como borrador'}
                  </p>
                </div>
                <div className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={formData.published}
                    onChange={e => setFormData({ ...formData, published: e.target.checked })}
                  />
                  <div className="w-11 h-6 bg-muted-foreground/30 peer-focus:outline-none ring-offset-background peer-focus:ring-2 peer-focus:ring-ring rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Medios Visuales</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Imagen Destacada (URL)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={formData.featuredImage}
                    onChange={e => setFormData({ ...formData, featuredImage: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                    placeholder="https://..."
                  />
                  <button
                    type="button"
                    onClick={() => setIsMediaPickerOpen(true)}
                    className="shrink-0 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 gap-2"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">Galería</span>
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">Pega una URL externa o selecciona desde la galería.</p>
              </div>
              
              {formData.featuredImage && (
                <div className="mt-4 border rounded-lg overflow-hidden bg-muted aspect-video relative flex items-center justify-center">
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={formData.featuredImage} alt="Preview" className="max-w-full max-h-full object-contain" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Configuración SEO</h2>
            </div>
            
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Meta Título</label>
                <input 
                  type="text" 
                  value={seoInfo.metaTitle}
                  onChange={e => setSeoInfo({ ...seoInfo, metaTitle: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Meta Descripción</label>
                <textarea 
                  value={seoInfo.metaDescription}
                  onChange={e => setSeoInfo({ ...seoInfo, metaDescription: e.target.value })}
                  rows={3}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">URL Canónica</label>
                <input 
                  type="text" 
                  value={seoInfo.canonical}
                  onChange={e => setSeoInfo({ ...seoInfo, canonical: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input 
                  type="checkbox" 
                  id="noIndex"
                  checked={seoInfo.noIndex}
                  onChange={e => setSeoInfo({ ...seoInfo, noIndex: e.target.checked })}
                  className="w-4 h-4 rounded border-input focus:ring-primary text-primary"
                />
                 <label htmlFor="noIndex" className="text-sm font-medium leading-none cursor-pointer">
                  Ocultar de buscadores (noIndex)
                </label>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sticky Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-md border-t shadow-lg flex justify-between items-center md:pl-64">
          <div className="pl-4">
             {saving ? (
                <span className="text-sm text-muted-foreground animate-pulse">Guardando cambios...</span>
             ) : (
                <span className="text-sm text-muted-foreground">Cambios sin guardar</span>
             )}
          </div>
          <div className="flex items-center gap-3 pr-4">
            {!isNew && (
              <>
                <a 
                  href={`/blog/${formData.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 gap-2"
                  title="Ver cómo quedará el post público"
                >
                  <ExternalLink className="w-4 h-4" />
                  Previsualizar
                </a>
                <button 
                  type="button"
                  onClick={handleDelete}
                  className="hidden md:inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 text-destructive hover:bg-destructive/10 h-10 px-4 py-2 gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar
                </button>
              </>
            )}
            <Link 
              href="/cms/posts"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
            >
              Cancelar
            </Link>
            <button 
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 py-2 gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : (isNew ? 'Publicar Post' : 'Guardar Cambios')}
            </button>
          </div>
        </div>

      </form>
      
      <MediaPickerModal 
        open={isMediaPickerOpen} 
        onOpenChange={setIsMediaPickerOpen}
        onSelect={(media) => {
          setFormData({ ...formData, featuredImage: media.url });
          setIsMediaPickerOpen(false);
        }}
      />
    </div>
  );
}
