import { motion } from 'framer-motion';

export type MediaItem = {
  id: string;
  url: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  user: { name: string; email: string };
};

interface MediaCardProps {
  item: MediaItem;
  index?: number;
  onClick?: () => void;
  actions?: React.ReactNode;
  selected?: boolean;
}

export default function MediaCard({ item, index = 0, onClick, actions, selected = false }: MediaCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.05 }}
      className={`group bg-card border rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all cursor-pointer ${
        selected ? 'ring-2 ring-primary border-transparent' : ''
      }`}
      onClick={onClick}
    >
      <div className="relative aspect-square bg-muted overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={item.url} 
          alt={item.fileName} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Glassmorphism Action Overlay */}
        <div 
          className={`absolute inset-0 bg-black/40 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px] ${
            selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
           {actions}
        </div>
      </div>
      
      <div className="p-3">
        <p className="text-sm font-medium truncate mb-1" title={item.fileName}>
          {item.fileName}
        </p>
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <span>{(item.sizeBytes / 1024).toFixed(1)} KB</span>
          <span className="truncate max-w-[80px]" title={item.user?.email || 'Desconocido'}>
            {item.user?.name || 'Usuario'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
