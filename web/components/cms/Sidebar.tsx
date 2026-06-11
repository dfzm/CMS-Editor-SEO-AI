'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Image as ImageIcon, LayoutTemplate, PanelLeftClose, PanelLeftOpen, Folder } from 'lucide-react';
import { LayoutGroup, motion } from 'framer-motion';
import { useState } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type NavItem = {
  name: string;
  href: string;
  icon: any;
  matchPaths?: string[];
  submenu?: { name: string; href: string }[];
};

const navItems: NavItem[] = [
  { name: 'Pages', href: '/cms/pages', icon: LayoutTemplate },
  { name: 'Medios', href: '/cms/media', icon: ImageIcon },
  { 
    name: 'Blog', 
    href: '/cms/posts', 
    icon: FileText,
    matchPaths: ['/cms/posts', '/cms/categories'],
    submenu: [
      { name: 'Artículos', href: '/cms/posts' },
      { name: 'Categorías', href: '/cms/categories' },
    ]
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 80 : 256 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-full bg-background border-r border-border flex flex-col pt-6 pb-4 relative z-20 shadow-sm"
    >
      <div className={cn("flex items-center px-6 mb-8", isCollapsed && "justify-center px-0")}>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-xl tracking-tight text-foreground truncate"
          >
            CMS Internal
          </motion.div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-1">
        <LayoutGroup>
          {navItems.map((item) => {
            const isActive = item.matchPaths 
              ? item.matchPaths.some(p => pathname?.startsWith(p))
              : pathname?.startsWith(item.href);
            const Icon = item.icon;

            return (
              <div key={item.name} className="flex flex-col gap-1">
                <Link
                  href={item.href}
                  className={cn(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                    isActive ? (item.submenu ? 'text-foreground' : 'text-primary') : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                    isCollapsed && 'justify-center px-0'
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  {isActive && !item.submenu && (
                    <motion.div
                      layoutId="active-nav"
                      className="absolute inset-0 bg-primary/10 rounded-md"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className={cn('h-5 w-5', isActive && 'text-primary')} />
                  {!isCollapsed && (
                    <span className="relative z-10">{item.name}</span>
                  )}
                </Link>

                {item.submenu && !isCollapsed && isActive && (
                  <div className="flex flex-col gap-1 pl-11 pr-2 pb-1">
                    {item.submenu.map(sub => {
                      const isSubActive = pathname === sub.href || pathname?.startsWith(sub.href + '/');
                      return (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          className={cn(
                            'block px-3 py-1.5 rounded-md text-sm transition-colors',
                            isSubActive ? 'text-primary font-medium bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                          )}
                        >
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </LayoutGroup>
      </nav>

      <div className="px-3 mt-auto">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors",
            isCollapsed && "justify-center px-0"
          )}
        >
          {isCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          {!isCollapsed && <span>Ocultar panel</span>}
        </button>
      </div>
    </motion.aside>
  );
}
