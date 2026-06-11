import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FilePenLine,
  Files,
  HardDrive,
  ImageIcon,
  LayoutPanelTop,
  NotebookPen,
  Sparkles,
} from 'lucide-react';
import { getCurrentUser } from '@/cms/auth/current-user';
import { prisma } from '@/core/utils/db';

const STORAGE_LIMIT_BYTES = 100 * 1024 * 1024;

function formatMegabytes(bytes: number) {
  return (bytes / (1024 * 1024)).toFixed(2);
}

function hasContent(value: string | null | undefined) {
  return Boolean(value?.trim());
}

export default async function CMSIndex() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/cms/login');
  }

  const [pages, posts, mediaAggregate] = await Promise.all([
    prisma.pages.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        seo: {
          select: {
            metaDescription: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.post.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        published: true,
        featuredImage: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.mediaRecord.aggregate({
      _sum: {
        sizeBytes: true,
      },
      _count: {
        id: true,
      },
    }),
  ]);

  const publishedPosts = posts.filter((post) => post.published).length;
  const draftPosts = posts.filter((post) => !post.published).length;
  const pagesMissingMetaDescription = pages.filter((page) => !hasContent(page.seo?.metaDescription)).length;
  const postsMissingFeaturedImage = posts.filter((post) => !hasContent(post.featuredImage)).length;
  const storageUsedBytes = mediaAggregate._sum.sizeBytes ?? 0;
  const storageProgress = Math.min((storageUsedBytes / STORAGE_LIMIT_BYTES) * 100, 100);

  const stats = [
    {
      label: 'Páginas',
      value: pages.length,
      helper: `${pagesMissingMetaDescription} con SEO pendiente`,
      icon: LayoutPanelTop,
    },
    {
      label: 'Posts publicados',
      value: publishedPosts,
      helper: `${draftPosts} borradores activos`,
      icon: NotebookPen,
    },
    {
      label: 'Borradores',
      value: draftPosts,
      helper: draftPosts > 0 ? 'Listos para revisión editorial' : 'Sin artículos pendientes',
      icon: FilePenLine,
    },
    {
      label: 'Storage usado',
      value: `${formatMegabytes(storageUsedBytes)} MB`,
      helper: `${mediaAggregate._count.id} archivos almacenados`,
      icon: HardDrive,
      progress: storageProgress,
    },
  ];

  const healthItems = [
    {
      label: 'Páginas sin meta description',
      count: pagesMissingMetaDescription,
      href: '/cms/pages',
      cta: 'Revisar páginas',
    },
    {
      label: 'Posts en borrador',
      count: draftPosts,
      href: '/cms/posts',
      cta: 'Ver borradores',
    },
    {
      label: 'Posts sin imagen destacada',
      count: postsMissingFeaturedImage,
      href: '/cms/posts',
      cta: 'Completar medios',
    },
  ];

  const hasHealthIssues = healthItems.some((item) => item.count > 0);

  const quickActions = [
    {
      title: 'Gestionar páginas',
      description: 'Revisa slugs, SEO y editores de páginas existentes.',
      href: '/cms/pages',
      icon: Files,
    },
    {
      title: 'Abrir galería',
      description: 'Sube, borra o copia recursos del repositorio de medios.',
      href: '/cms/media',
      icon: ImageIcon,
    },
    {
      title: 'Gestionar blog',
      description: 'Consulta artículos, estados editoriales y borradores.',
      href: '/cms/posts',
      icon: NotebookPen,
    },
    ...(user.role === 'SEO'
      ? [
          {
            title: 'Crear nuevo post',
            description: 'Accede directamente al editor para redactar un artículo.',
            href: '/cms/posts/new',
            icon: Sparkles,
          },
        ]
      : []),
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <section className="rounded-3xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="relative px-6 py-8 md:px-8 md:py-10 bg-gradient-to-br from-primary/10 via-background to-background">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary/80">
              Panel de mando
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Bienvenido, {user.name}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Esta home resume el estado operativo del CMS: contenido, salud SEO editorial y uso
              del almacenamiento en una sola vista.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="rounded-2xl border bg-card text-card-foreground p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">{stat.helper}</p>

              {'progress' in stat ? (
                <div className="mt-5 space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{formatMegabytes(storageUsedBytes)} MB usados</span>
                    <span>100 MB límite</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        storageProgress > 80 ? 'bg-destructive' : 'bg-primary'
                      }`}
                      style={{ width: `${Math.max(storageProgress, 1)}%` }}
                    />
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </section>

      <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="border-b bg-muted/30 px-6 py-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Salud del sitio</h2>
              <p className="text-sm text-muted-foreground">
                Señales rápidas para corregir bloqueos editoriales y SEO.
              </p>
            </div>
            {hasHealthIssues ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                Atención requerida
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Sin incidencias
              </div>
            )}
          </div>

          <div className="p-6 space-y-4">
            {healthItems.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border bg-background/60 p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-2xl font-bold tracking-tight">{item.count}</p>
                </div>

                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2 self-start rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {item.cta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="border-b bg-muted/30 px-6 py-5">
            <h2 className="text-xl font-semibold">Accesos rápidos</h2>
            <p className="text-sm text-muted-foreground">
              Atajos directos a las áreas operativas más usadas del CMS.
            </p>
          </div>

          <div className="p-6 grid gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group rounded-2xl border bg-background/60 p-5 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{action.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{action.description}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
