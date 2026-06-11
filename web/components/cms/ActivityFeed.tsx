'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface Activity {
  id: string;
  action: string;
  entityType: string;
  entityTitle: string;
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
}

export default function ActivityFeed() {
  const [isOpen, setIsOpen] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch activities when opening the dropdown (lazy mounting)
  useEffect(() => {
    if (isOpen && activities.length === 0) {
      fetchActivities();
    }
  }, [isOpen]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/activity');
      if (res.ok) {
        const data = await res.json();
        setActivities(data.activities || []);
      }
    } catch (error) {
      console.error('Error fetching activity:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE': return 'text-green-500';
      case 'UPDATE': return 'text-blue-500';
      case 'DELETE': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const translateAction = (action: string) => {
    switch (action) {
      case 'CREATE': return 'creó';
      case 'UPDATE': return 'actualizó';
      case 'DELETE': return 'eliminó';
      default: return action;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center p-2 rounded-full transition-colors hover:bg-muted text-muted-foreground focus:outline-none"
        title="Activity Feed"
      >
        <Bell className="w-5 h-5" />
        {/* Red dot indicator - simplified logic, always show if we assume there is activity */}
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-background"></span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-lg shadow-lg overflow-hidden z-50">
          <div className="p-3 border-b border-border bg-muted/30">
            <h3 className="font-semibold text-sm">Actividad Reciente</h3>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                Cargando actividad...
              </div>
            ) : activities.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No hay actividad reciente.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-border">
                {activities.map((act) => (
                  <div key={act.id} className="p-3 hover:bg-muted/30 transition-colors text-sm">
                    <p className="text-foreground">
                      <span className="font-medium">{act.user.name || act.user.email}</span>{' '}
                      <span className={getActionColor(act.action)}>{translateAction(act.action)}</span>{' '}
                      {act.entityType.toLowerCase()}: <span className="font-medium">&ldquo;{act.entityTitle}&rdquo;</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(act.createdAt), { addSuffix: true, locale: es })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
