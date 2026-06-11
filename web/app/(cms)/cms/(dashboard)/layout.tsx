'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/web/components/cms/Sidebar';
import PageTransition from '@/web/components/cms/PageTransition';
import { LogOut, UserCircle } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

import ThemeToggle from '@/web/components/cms/ThemeToggle';
import ActivityFeed from '@/web/components/cms/ActivityFeed';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isProfileRoute = pathname?.startsWith('/cms/profile');

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/cms/login');
    router.refresh();
  };
  
  // Create breadcrumb from pathname
  const pathSegments = pathname?.split('/').filter(Boolean).slice(1) || [];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      
      {/* Sidebar Envolvente */}
      <Sidebar />
      
      {/* Contenido Principal */}
      <div className="flex flex-col flex-1 min-w-0">
        
        {/* Barra Superior / Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border z-10">
          <div className="flex items-center gap-2">
            <nav className="hidden sm:flex" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-sm text-muted-foreground">
                <li>CMS</li>
                {pathSegments.map((segment, index) => (
                  <li key={segment} className="flex items-center">
                    <span className="mx-2">/</span>
                    <span className={`capitalize ${index === pathSegments.length - 1 ? 'text-foreground font-medium' : ''}`}>
                      {segment}
                    </span>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <ActivityFeed />
            <ThemeToggle />
            <Link
              href="/cms/profile"
              className={`flex items-center justify-center p-2 rounded-full transition-colors ${
                isProfileRoute
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-muted text-muted-foreground'
              }`}
              title="User Profile"
            >
              <UserCircle className="w-5 h-5" />
            </Link>
            <div className="w-px h-6 bg-border" />
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </header>
        
        {/* Área de Página Animada */}
        <main className="flex-1 overflow-y-auto relative bg-muted/20">
          <div className="h-full px-6 py-8 mx-auto max-w-7xl">
            <AnimatePresence mode="popLayout" initial={false}>
              <PageTransition>
                {children}
              </PageTransition>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
