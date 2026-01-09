
import React from 'react';
import { GlobalView } from '../types';

interface Props {
  activeView: GlobalView;
  onNavigate: (view: GlobalView) => void;
  unreadCount?: number;
}

export default function BottomNav({ activeView, onNavigate, unreadCount = 3 }: Props) {
  const navItems: { id: GlobalView; icon: React.ReactNode; label: string }[] = [
    {
      id: 'home',
      label: 'Inicio',
      icon: <svg className="w-7 h-7" fill={activeView === 'home' ? "#0866ff" : "none"} stroke={activeView === 'home' ? "#0866ff" : "#65676b"} strokeWidth={activeView === 'home' ? 0 : 2} viewBox="0 0 24 24"><path d="M12 2.1L1 12h3v9h7v-6h2v6h7v-9h3L12 2.1zm0 2.69L19.5 12h-1.5v7h-5v-6h-2v6h-5v-7H4.5L12 4.79z" fillRule="evenodd"/></svg>
    },
    {
      id: 'watch',
      label: 'Video',
      icon: <svg className="w-7 h-7" fill={activeView === 'watch' ? "#0866ff" : "none"} stroke={activeView === 'watch' ? "#0866ff" : "#65676b"} strokeWidth={activeView === 'watch' ? 0 : 2} viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" fill={activeView === 'watch' ? "currentColor" : "none"}/></svg>
    },
    {
      id: 'marketplace',
      label: 'Marketplace',
      icon: <svg className="w-7 h-7" fill={activeView === 'marketplace' ? "#0866ff" : "none"} stroke={activeView === 'marketplace' ? "#0866ff" : "#65676b"} strokeWidth={activeView === 'marketplace' ? 0 : 2} viewBox="0 0 24 24"><path d="M12 2l-5.5 9h11L12 2zm0 3.8L13.5 9h-3L12 5.8zM4 12h16v8H4z" fillRule="evenodd"/></svg>
    },
    {
      id: 'notifications',
      label: 'Notificaciones',
      icon: (
        <div className="relative">
          <svg className="w-7 h-7" fill={activeView === 'notifications' ? "#0866ff" : "none"} stroke={activeView === 'notifications' ? "#0866ff" : "#65676b"} strokeWidth={activeView === 'notifications' ? 0 : 2} viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z" fillRule="evenodd"/></svg>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold px-1.5 rounded-full border border-white">
              {unreadCount}
            </span>
          )}
        </div>
      )
    },
    {
      id: 'menu',
      label: 'Menú',
      icon: (
        <div className="relative">
             <img src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=100&auto=format&fit=crop" className={`w-7 h-7 rounded-full object-cover border-2 ${activeView === 'menu' ? 'border-[#0866ff]' : 'border-gray-300'}`} alt="menu" />
             <div className="absolute -bottom-1 -right-1 bg-gray-100 rounded-full p-[1px] border border-white">
                 <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/></svg>
             </div>
        </div>
      )
    }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-300 flex justify-around items-center h-14 z-[90] px-1 pb-safe">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavigate(item.id)}
          className="flex-1 h-full flex items-center justify-center active:bg-gray-100 rounded-lg transition-colors"
        >
           {item.icon}
        </button>
      ))}
    </div>
  );
}
