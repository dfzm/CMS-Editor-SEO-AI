export const metadata = {
  title: 'Website',
  description: 'Public Website',
};

export const dynamic = 'force-dynamic';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body style={{ margin: 0, padding: 0, fontFamily: 'serif' }}>
        {children}
      </body>
    </html>
  );
}
