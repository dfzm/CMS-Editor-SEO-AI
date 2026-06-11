import Link from 'next/link';
import { CheckCircle2, CircleDashed, FileText, Pencil, Plus } from 'lucide-react';
import { prisma } from '@/core/utils/db';
import { getSession } from '@/cms/auth/session';

export default async function PostsList() {
  const session = await getSession();
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      author: {
        select: { name: true },
      },
    },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Gestión del Blog</h1>

        {session?.role === 'SEO' && (
          <Link
            href="/cms/posts/new"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Crear Nuevo Post
          </Link>
        )}
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground">Título</th>
                <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground whitespace-nowrap">Fecha</th>
                <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground">Estado</th>
                <th className="h-12 px-6 text-right align-middle font-medium text-muted-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {posts.length === 0 ? (
                <tr className="border-b transition-colors">
                  <td colSpan={4} className="p-6 align-middle text-center text-muted-foreground h-32">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="h-8 w-8 text-muted-foreground/50" />
                      <span>No hay posts publicados en el blog.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr
                    key={post.id}
                    className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted group"
                  >
                    <td className="p-6 align-middle">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-base">{post.title}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[300px]" title={post.slug}>
                          /{post.slug}
                        </span>
                        <span className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-muted flex items-center justify-center text-[8px] uppercase font-bold">
                            {post.author?.name?.charAt(0) || '?'}
                          </span>
                          {post.author?.name || 'Autor Desconocido'}
                        </span>
                      </div>
                    </td>
                    <td className="p-6 align-middle text-muted-foreground whitespace-nowrap">
                      {new Date(post.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="p-6 align-middle">
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                          post.published
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400'
                            : 'bg-muted text-muted-foreground border-border'
                        }`}
                      >
                        {post.published ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <CircleDashed className="w-3.5 h-3.5" />
                        )}
                        {post.published ? 'Publicado' : 'Borrador'}
                      </div>
                    </td>
                    <td className="p-6 align-middle text-right">
                      <Link
                        href={`/cms/posts/${post.id}`}
                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Editar Post"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Editar</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
