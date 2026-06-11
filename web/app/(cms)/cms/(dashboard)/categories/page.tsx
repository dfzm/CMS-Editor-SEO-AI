import { Folder, Search } from 'lucide-react';
import { prisma } from '@/core/utils/db';
import { getSession } from '@/cms/auth/session';
import CategoryForm from '@/web/components/cms/CategoryForm';
import CategoryDeleteButton from '@/web/components/cms/CategoryDeleteButton';

export default async function CategoriesList() {
  const session = await getSession();
  const categories = await prisma.category.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { posts: true }
      }
    }
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Categorías</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Col: Form */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Folder className="w-5 h-5 text-primary" />
              Añadir Categoría
            </h2>
            {session?.role === 'SEO' ? (
              <CategoryForm />
            ) : (
              <p className="text-sm text-muted-foreground">Solo los usuarios con rol SEO pueden crear categorías.</p>
            )}
          </div>
        </div>

        {/* Right Col: List */}
        <div className="md:col-span-2 space-y-4">
          <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b bg-muted/30">
                  <tr className="border-b transition-colors">
                    <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground">Nombre / Slug</th>
                    <th className="h-12 px-6 text-left align-middle font-medium text-muted-foreground whitespace-nowrap">Posts</th>
                    <th className="h-12 px-6 text-right align-middle font-medium text-muted-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {categories.length === 0 ? (
                    <tr className="border-b transition-colors">
                      <td colSpan={3} className="p-6 align-middle text-center text-muted-foreground h-32">
                        No hay categorías creadas.
                      </td>
                    </tr>
                  ) : (
                    categories.map((category) => (
                      <tr
                        key={category.id}
                        className="border-b transition-colors hover:bg-muted/50 group"
                      >
                        <td className="p-6 align-middle">
                          <div className="flex flex-col gap-1">
                            <span className="font-semibold text-base">{category.name}</span>
                            <span className="text-xs text-muted-foreground">
                              /{category.slug}
                            </span>
                          </div>
                        </td>
                        <td className="p-6 align-middle text-muted-foreground whitespace-nowrap">
                          {category._count.posts} posts
                        </td>
                        <td className="p-6 align-middle text-right">
                          {session?.role === 'SEO' && (
                            <CategoryDeleteButton id={category.id} />
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
