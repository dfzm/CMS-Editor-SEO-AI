import Link from 'next/link';
import { FileText, Pencil } from 'lucide-react';
import { prisma } from '@/core/utils/db';

export default async function PagesList() {
  const pages = await prisma.pages.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      slug: true,
      type: true,
      createdAt: true,
    },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Pages</h1>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground">Title</th>
                <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground">Slug</th>
                <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground">Created At</th>
                <th className="h-12 px-6 text-right align-middle font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {pages.length === 0 ? (
                <tr className="border-b transition-colors">
                  <td colSpan={4} className="p-6 align-middle text-center text-muted-foreground h-32">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="h-8 w-8 text-muted-foreground/50" />
                      <span>No pages found. run the CLI.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                pages.map((page) => (
                  <tr
                    key={page.id}
                    className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted group"
                  >
                    <td className="p-6 align-middle font-medium">
                      <div className="flex items-center gap-2">
                        {page.title}
                        {page.type === 'LANDING' && (
                          <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                            LANDING
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-6 align-middle text-muted-foreground">
                      <span className="bg-muted px-2 py-1 rounded-md text-xs font-mono">{page.slug}</span>
                    </td>
                    <td className="p-6 align-middle text-muted-foreground whitespace-nowrap">
                      {new Date(page.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="p-6 align-middle text-right">
                      <Link
                        href={`/cms/pages/${page.id}`}
                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Edit Page"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Edit</span>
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
