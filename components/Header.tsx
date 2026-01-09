
import React, { useState, useRef, useEffect } from 'react';
import { ProfileData, GlobalView } from '../types';

interface Props {
  profile: ProfileData;
  activeView: GlobalView;
  onNavigate: (view: GlobalView) => void;
  onLogout?: () => void;
  onRequestLogin?: () => void;
  isOwner?: boolean;
  onOpenStats?: () => void; 
}

export default function Header({ profile, activeView, onNavigate, onLogout, onRequestLogin, isOwner, onOpenStats }: Props) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showConfigMenu, setShowConfigMenu] = useState(false);
  
  // Estado para el truco secreto de login (5 clicks en el logo)
  const [secretClickCount, setSecretClickCount] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const configMenuRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (configMenuRef.current && !configMenuRef.current.contains(event.target as Node)) {
        setShowConfigMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMessengerClick = () => {
      // Abre Messenger real o simulación
      window.location.href = "https://m.me/"; 
  };

  const handleConfigOption = (option: string) => {
      if (option === 'Estadísticas' && onOpenStats) {
          onOpenStats();
      } else if (option === 'Cerrar sesión' && onLogout) {
          onLogout();
      }
      setShowConfigMenu(false);
  };

  const handleSecretClick = () => {
      if (isOwner) return; 
      setSecretClickCount(prev => prev + 1);
      setTimeout(() => setSecretClickCount(0), 1000);
      if (secretClickCount >= 4) {
          if (onRequestLogin) onRequestLogin();
          setSecretClickCount(0);
      }
  };

  const handleOpenApp = () => {
      setIsRedirecting(true);
      setTimeout(() => {
          setIsRedirecting(false);
          window.scrollTo(0, 0);
      }, 2500); 
  };

  return (
    <>
    {/* SPINNER FULL SCREEN META STYLE */}
    {isRedirecting && (
        <div className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center animate-in fade-in">
             <div className="w-20 h-20 mb-32">
                 <svg className="w-full h-full text-[#0866ff]" viewBox="0 0 36 36" fill="currentColor">
                    <path d="M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471l.026-.005v-13.03H10.53v-4.436h3.148v-2.956c0-4.224 2.146-6.319 6.27-6.319 1.767 0 3.321.146 3.321.146v3.708h-2.147c-1.848 0-2.428.948-2.428 2.228v3.193h4.743l-.626 4.436h-4.117v13.434z"></path>
                 </svg>
            </div>
            <div className="absolute bottom-10 flex flex-col items-center opacity-80">
                <span className="text-gray-500 text-xs mb-1">from</span>
                <div className="flex items-center space-x-1.5 font-bold text-[#0866ff] tracking-tight text-lg">
                    <svg className="w-6 h-4" viewBox="0 0 550 300" fill="currentColor">
                           <path d="M375.2,192.4c-7.8-13.9-20.9-46.6-20.9-46.6c-20.9-42.9-46.8-59.5-79.3-59.5c-30.8,0-58.7,14-77.9,50.1l-2,3.8c-11.8,22.1-23.7,44.7-36.4,66.8c-12.8,22.3-27.4,36.5-47.5,36.5c-18.7,0-30.3-12.8-30.3-33.8V95.7H41.3v116.7c0,35.2,23.3,64.4,62.8,64.4c32.7,0,52.2-16.7,68.8-45.7l2.1-3.7c12.2-21.3,23.8-43.2,36.1-64.7c11.9-20.9,23.3-34.6,40.1-34.6c15.1,0,25.2,11.2,32.3,23.8c7.8,13.9,20.9,46.6,20.9,46.6c20.9,42.9,46.8,59.5,79.3,59.5c30.8,0,58.7-14,77.9-50.1l2-3.8c11.8-22.1,23.7-44.7,36.4-66.8c12.8-22.3,27.4-36.5,47.5-36.5c18.7,0,30.3,12.8,30.3,33.8v114h39.6V93.1c0-35.2-23.3-64.4-62.8-64.4c-32.7,0-52.2,16.7-68.8,45.7l-2.1,3.7c-12.2,21.3-23.8,43.2-36.1,64.7c-11.9,20.9-23.3,34.6-40.1,34.6C432,177.3,421.9,166.1,414.8,153.5L375.2,192.4z"/>
                    </svg>
                    <span>Meta</span>
                </div>
            </div>
        </div>
    )}

    <header className="sticky top-0 z-[100] bg-white shadow-sm flex flex-col w-full select-none">
      {/* VISTA ESCRITORIO (Simplificada) */}
      <div className="hidden md:flex items-center justify-between px-4 h-14 w-full shadow-md z-50">
         <div className="flex items-center space-x-2">
            <svg onClick={() => { onNavigate('home'); }} viewBox="0 0 36 36" className="w-10 h-10 text-[#0866ff] fill-current cursor-pointer" >
              <path d="M15 35.8C6.5 34.3 0 26.9 0 18 0 8.1 8.1 0 18 0s18 8.1 18 18c0 8.9-6.5 16.3-15 17.8l-1-.8h-4l-1 .8z"></path>
              <path className="text-white fill-current" d="M25 23l.8-5H21v-3.5c0-1.4.5-2.5 2.7-2.5H26V7.4c-1.3-.2-2.7-.4-4-.4-4.1 0-7 2.5-7 7v4h-4.5v5H15v12.7c1 .2 2 .3 3 .3s2-.1 3-.3V23h4z"></path>
           </svg>
         </div>
         {/* Centro - Iconos Desktop */}
         <div className="flex space-x-10 h-full">
            <div onClick={() => onNavigate('home')} className={`cursor-pointer px-10 h-full flex items-center border-b-[3px] transition ${activeView === 'home' ? 'border-[#0866ff] text-[#0866ff]' : 'border-transparent text-gray-500 hover:bg-gray-100'}`}>
                <svg className="w-7 h-7" fill={activeView === 'home' ? "currentColor" : "none"} stroke="currentColor" strokeWidth={activeView === 'home' ? 0 : 2} viewBox="0 0 24 24"><path d="M12 2.1L1 12h3v9h7v-6h2v6h7v-9h3L12 2.1zm0 2.69L19.5 12h-1.5v7h-5v-6h-2v6h-5v-7H4.5L12 4.79z"/></svg>
            </div>
            <div onClick={() => onNavigate('marketplace')} className={`cursor-pointer px-10 h-full flex items-center border-b-[3px] transition ${activeView === 'marketplace' ? 'border-[#0866ff] text-[#0866ff]' : 'border-transparent text-gray-500 hover:bg-gray-100'}`}>
                <svg className="w-7 h-7" fill={activeView === 'marketplace' ? "currentColor" : "none"} stroke="currentColor" strokeWidth={activeView === 'marketplace' ? 0 : 2} viewBox="0 0 24 24"><path d="M12 2l-5.5 9h11L12 2zm0 3.8L13.5 9h-3L12 5.8zM4 12h16v8H4z"/></svg>
            </div>
         </div>
         {/* Derecha */}
         <div className="flex items-center space-x-2 relative" ref={menuRef}>
            <div className="w-10 h-10 bg-[#e4e6eb] rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition" onClick={() => onNavigate('menu')}>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z"/></svg>
            </div>
            <div onClick={() => setShowUserMenu(!showUserMenu)} className="w-10 h-10 rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition relative ml-2">
                <img src={profile.profilePic} className="w-full h-full object-cover" alt="profile" />
            </div>
            {showUserMenu && (
                <div className="absolute top-12 right-0 w-[300px] bg-white rounded-lg shadow-xl border border-gray-100 p-2 z-50">
                    <button onClick={() => { onLogout && onLogout(); setShowUserMenu(false); }} className="w-full text-left flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition">
                        <span className="font-medium text-[#050505]">Cerrar sesión</span>
                    </button>
                </div>
            )}
         </div>
      </div>

      {/* VISTA MÓVIL (Clon Exacto App) */}
      <div className="flex md:hidden h-[54px] items-center justify-between px-4 bg-white">
         <div className="flex items-center">
             {/* LOGO FACEBOOK TEXTO en HOME */}
             {activeView === 'home' ? (
                 <h1 
                    className="text-[28px] font-bold text-[#0866ff] tracking-tighter select-none cursor-pointer"
                    style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}
                    onClick={handleSecretClick}
                 >
                     facebook
                 </h1>
             ) : (
                 // Botón atrás en otras vistas
                 <div className="flex items-center space-x-3">
                     <button onClick={() => onNavigate('home')} className="p-1 -ml-2">
                         <svg className="w-6 h-6 text-[#050505]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                     </button>
                     <span className="font-semibold text-[17px] truncate max-w-[200px]">
                         {activeView === 'profile' ? profile.name : activeView === 'notifications' ? 'Notificaciones' : activeView === 'menu' ? 'Menú' : 'Facebook'}
                     </span>
                 </div>
             )}
         </div>

         <div className="flex items-center space-x-2">
             {/* Icono + (Crear) */}
             <div className="w-9 h-9 bg-[#e4e6eb] rounded-full flex items-center justify-center cursor-pointer active:bg-gray-300 transition" onClick={() => onNavigate('profile')}>
                <svg className="w-5 h-5 text-[#050505]" fill="currentColor" viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
             </div>

             {/* Icono Lupa (Buscar) */}
             <div className="w-9 h-9 bg-[#e4e6eb] rounded-full flex items-center justify-center cursor-pointer active:bg-gray-300 transition">
                 <svg className="w-5 h-5 text-[#050505]" fill="currentColor" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
             </div>

             {/* Icono Messenger */}
             <div className="w-9 h-9 bg-[#e4e6eb] rounded-full flex items-center justify-center cursor-pointer active:bg-gray-300 transition relative" onClick={handleMessengerClick}>
                 <svg className="w-5 h-5 text-[#050505]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.34 2 2 6.13 2 11.67c0 2.92 1.25 5.56 3.29 7.4.2.19.46.3.73.3.16 0 .32-.04.47-.11.62-.3 1.28-.6 1.96-.91.56-.26 1.14-.15 1.63.13 1.24.7 2.66 1.1 4.15 1.1 5.66 0 10-4.13 10-9.67S17.66 2 12 2zm-1.4 12.2l-2.6-2.8c-.4-.4-1.1-.4-1.5 0l-3.2 3.4c-.6.6-1.5.1-1.2-.7l2.8-5.7c.4-.8 1.4-.9 1.9-.3l2.6 2.8c.4.4 1.1.4 1.5 0l3.2-3.4c.6-.6 1.5-.1 1.2.7l-2.8 5.7c-.4.8-1.5.9-1.9.3z"/></svg>
                 {/* Badge opcional */}
                 <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1 rounded-full border border-white">2</div>
             </div>
             
             {isOwner && (
                 <button onClick={() => setShowConfigMenu(!showConfigMenu)} className="ml-1 text-gray-500">
                     <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                 </button>
             )}
         </div>

         {showConfigMenu && isOwner && (
            <div className="absolute top-14 right-2 w-48 bg-white shadow-xl border border-gray-200 rounded-lg z-50 animate-in fade-in py-1">
                <button onClick={() => handleConfigOption('Estadísticas')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-2 text-sm text-[#050505] font-semibold border-b border-gray-100">
                    <span>📊</span><span>Estadísticas</span>
                </button>
                <button onClick={() => handleConfigOption('Cerrar sesión')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-2 text-sm text-red-600 font-semibold">
                    <span>🚪</span><span>Cerrar sesión</span>
                </button>
            </div>
         )}
      </div>
    </header>
    </>
  );
}
