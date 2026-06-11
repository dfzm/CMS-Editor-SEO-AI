'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Save, FileText, Settings, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ContentBlock } from '@/core/types/content-blocks';
import ContentBlocksEditor from './ContentBlocksEditor';

type InitialPage = {
  id: string;
  title: string;
  slug: string;
  type: 'STANDARD' | 'LANDING';
  contentBlocks: ContentBlock[] | null;
  seo: {
    metaTitle: string | null;
    metaDescription: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    canonical: string | null;
    noIndex: boolean;
  } | null;
};

export default function PageEditorClient({
  initialPage,
  userRole,
}: {
  initialPage: InitialPage;
  userRole: string;
}) {
  const router = useRouter();
  const pageId = initialPage.id;
  const isSeoUser = userRole === 'SEO';
  const isLanding = initialPage.type === 'LANDING';

  const [savingBase, setSavingBase] = useState(false);
  const [savingSeo, setSavingSeo] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState(initialPage.title);
  const [slug, setSlug] = useState(initialPage.slug);

  const [metaTitle, setMetaTitle] = useState(initialPage.seo?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(initialPage.seo?.metaDescription || '');
  const [ogTitle, setOgTitle] = useState(initialPage.seo?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(initialPage.seo?.ogDescription || '');
  const [canonical, setCanonical] = useState(initialPage.seo?.canonical || '');
  const [noIndex, setNoIndex] = useState(initialPage.seo?.noIndex || false);

  const saveBaseData = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBase(true);
    setError('');

    try {
      const res = await fetch(`/api/cms/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, slug }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success('Informacion base guardada correctamente');
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      toast.error(message);
      setError(message);
    } finally {
      setSavingBase(false);
    }
  };

  const saveSeoData = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSeo(true);
    setError('');

    try {
      const res = await fetch(`/api/cms/seo/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metaTitle, metaDescription, ogTitle, ogDescription, canonical, noIndex }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success('Configuracion SEO guardada');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      toast.error(message);
      setError(message);
    } finally {
      setSavingSeo(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-24">
      <div className="flex items-center gap-4">
        <Link href="/cms/pages" className="p-2 hover:bg-muted rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Editar Pagina
            {isLanding && (
              <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-sm font-medium text-amber-600 dark:text-amber-400">
                LANDING
              </span>
            )}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isSeoUser
              ? 'Modifica la informacion y SEO de esta pagina.'
              : 'Modifica la informacion base de esta pagina.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/15 text-destructive font-medium p-4 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className={`grid gap-8 ${isSeoUser ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
        <div className="bg-card border rounded-xl overflow-hidden shadow-sm h-fit">
          <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Informacion Base</h2>
          </div>
          <form onSubmit={saveBaseData} className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Titulo de la pagina</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Slug (URL)</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
              />
            </div>

            <div className="pt-2">
              <button
                disabled={savingBase}
                type="submit"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full gap-2"
              >
                <Save className="w-4 h-4" />
                {savingBase ? 'Guardando...' : 'Guardar Informacion'}
              </button>
            </div>
          </form>
        </div>

        {isSeoUser && (
          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Configuracion SEO</h2>
            </div>

            <div className="p-6">
              <form onSubmit={saveSeoData} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Meta Titulo</label>
                  <input
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Meta Descripcion</label>
                  <textarea
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Open Graph Title</label>
                  <input
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Open Graph Description</label>
                  <textarea
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Canonical URL</label>
                  <input
                    value={canonical}
                    onChange={(e) => setCanonical(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="noIndex"
                    checked={noIndex}
                    onChange={(e) => setNoIndex(e.target.checked)}
                    className="w-4 h-4 rounded border-input focus:ring-primary text-primary"
                  />
                  <label htmlFor="noIndex" className="text-sm font-medium leading-none cursor-pointer">
                    noIndex (Ocultar de Motores de Busqueda)
                  </label>
                </div>

                <div className="pt-4">
                  <button
                    disabled={savingSeo}
                    type="submit"
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-emerald-600 text-white hover:bg-emerald-700 h-10 px-4 py-2 w-full gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {savingSeo ? 'Guardando...' : 'Guardar SEO'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Content Blocks — solo visible en páginas tipo LANDING */}
      {isLanding && (
        <ContentBlocksEditor
          pageId={pageId}
          initialBlocks={initialPage.contentBlocks}
        />
      )}
    </div>
  );
}
