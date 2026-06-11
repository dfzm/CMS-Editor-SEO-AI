import '../globals.css';
import { Toaster } from 'sonner';
import ThemeScript from '@/web/components/cms/ThemeScript';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'CMS Dashboard',
  description: 'Internal CMS Dashboard',
};

export default function CMSLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="font-sans antialiased bg-background text-foreground h-full overflow-hidden">
        {children}
        <Toaster position="bottom-right" richColors theme="system" />
      </body>
    </html>
  );
}
