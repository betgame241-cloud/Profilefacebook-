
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
  const [activeTab, setActiveTab] = useState<GlobalView>('profile');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showConfigMenu, setShowConfigMenu] = useState(false);
  
  // Estado para el truco secreto de login
  const [secretClickCount, setSecretClickCount] = useState(0);
  
  // Estado para simulación de redirección (Abrir en App)
  const [isRedirecting, setIsRedirecting] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const configMenuRef = useRef<HTMLDivElement>(null);
  
  // Sincronizar tab con vista externa
  useEffect(() => {
    setActiveTab(activeView);
  }, [activeView]);
  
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
      window.location.href = "mailto:martinezarmando55573@gmail.com";
  };

  const handleConfigOption = (option: string) => {
      if (option === 'Estadísticas' && onOpenStats) {
          onOpenStats();
      } else if (option === 'Cerrar sesión' && onLogout) {
          onLogout();
      }
      setShowConfigMenu(false);
  };

  // MANEJADOR DEL TRUCO SECRETO
  const handleSecretClick = () => {
      if (isOwner) return; // Si ya eres dueño, no hacer nada
      
      setSecretClickCount(prev => prev + 1);
      
      // Reiniciar contador si deja de hacer click por 1 segundo
      setTimeout(() => setSecretClickCount(0), 1000);

      // Si llega a 5 clicks, pedir login
      if (secretClickCount >= 4) {
          if (onRequestLogin) onRequestLogin();
          setSecretClickCount(0);
      }
  };

  // Simulación de redirección "Abrir en App"
  const handleOpenApp = () => {
      setIsRedirecting(true);
      setTimeout(() => {
          setIsRedirecting(false);
          window.scrollTo(0, 0);
      }, 3000); // 3 segundos de carga para realismo
  };

  return (
    <>
    {/* OVERLAY DE CARGA (Simulación de App Switch) */}
    {isRedirecting && (
        <div className="fixed inset-0 bg-white z-[500] flex flex-col items-center justify-center animate-in fade-in">
            <div className="w-16 h-16 relative mb-6">
                 <svg className="w-full h-full text-[#0866ff] animate-pulse" viewBox="0 0 36 36" fill="currentColor">
                    <path d="M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471l.026-.005v-13.03H10.53v-4.436h3.148v-2.956c0-4.224 2.146-6.319 6.27-6.319 1.767 0 3.321.146 3.321.146v3.708h-2.147c-1.848 0-2.428.948-2.428 2.228v3.193h4.743l-.626 4.436h-4.117v13.434z"></path>
                 </svg>
            </div>
            
            <div className="flex flex-col items-center space-y-2">
                <p className="text-gray-900 font-bold text-lg">Facebook</p>
                <div className="w-6 h-6 border-2 border-gray-200 border-t-[#0866ff] rounded-full animate-spin"></div>
            </div>

            <div className="absolute bottom-10 flex flex-col items-center">
                <span className="text-gray-400 text-xs">from</span>
                <div className="flex items-center space-x-1 font-bold text-[#0866ff]">
                    <svg className="w-5 h-3" viewBox="0 0 550 300" fill="currentColor">
                           <path d="M375.2,192.4c-7.8-13.9-20.9-46.6-20.9-46.6c-20.9-42.9-46.8-59.5-79.3-59.5c-30.8,0-58.7,14-77.9,50.1l-2,3.8c-11.8,22.1-23.7,44.7-36.4,66.8c-12.8,22.3-27.4,36.5-47.5,36.5c-18.7,0-30.3-12.8-30.3-33.8V95.7H41.3v116.7c0,35.2,23.3,64.4,62.8,64.4c32.7,0,52.2-16.7,68.8-45.7l2.1-3.7c12.2-21.3,23.8-43.2,36.1-64.7c11.9-20.9,23.3-34.6,40.1-34.6c15.1,0,25.2,11.2,32.3,23.8c7.8,13.9,20.9,46.6,20.9,46.6c20.9,42.9,46.8,59.5,79.3,59.5c30.8,0,58.7-14,77.9-50.1l2-3.8c11.8-22.1,23.7-44.7,36.4-66.8c12.8-22.3,27.4-36.5,47.5-36.5c18.7,0,30.3,12.8,30.3,33.8v114h39.6V93.1c0-35.2-23.3-64.4-62.8-64.4c-32.7,0-52.2,16.7-68.8,45.7l-2.1,3.7c-12.2,21.3-23.8,43.2-36.1,64.7c-11.9,20.9-23.3,34.6-40.1,34.6C432,177.3,421.9,166.1,414.8,153.5L375.2,192.4z"/>
                    </svg>
                    <span>Meta</span>
                </div>
            </div>
        </div>
    )}

    <header className="sticky top-0 z-[100] bg-white shadow-sm flex flex-col w-full">
      {/* BANNER PROMOCIONAL APP (Visible en todos los dispositivos) */}
      <div className="bg-[#fff] border-b border-gray-200 px-3 py-2 flex justify-between items-center transition-colors hover:bg-gray-50 cursor-pointer relative z-[101]" onClick={handleOpenApp}>
          <div className="flex items-center space-x-2.5">
              <div className="bg-[#0866ff] p-1.5 rounded-[8px]">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.647 4.504-4.647 1.296 0 2.652.231 2.652.231v2.905h-1.498c-1.49 0-1.956.925-1.956 1.874v2.25h3.28l-.524 3.47h-2.756v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </div>
              <div className="flex flex-col">
                  <span className="text-[13px] text-[#050505] leading-tight">Facebook</span>
                  <span className="text-[11px] text-gray-500 leading-tight">Obtén la aplicación.</span>
              </div>
          </div>
          <button 
             onClick={(e) => { e.stopPropagation(); handleOpenApp(); }}
             className="text-[#0064e0] text-[13px] font-semibold bg-[#e7f3ff] hover:bg-[#dbe7f2] rounded-full px-3 py-1.5 transition"
          >
              ABRIR
          </button>
      </div>

      {/* VISTA ESCRITORIO */}
      <div className="hidden md:flex items-center justify-between px-4 h-14 w-full">
         {/* Izquierda */}
         <div className="flex items-center space-x-2">
            {/* Truco secreto en desktop: Click en el logo */}
            <svg onClick={() => { onNavigate('home'); handleSecretClick(); }} viewBox="0 0 36 36" className="w-10 h-10 text-[#0866ff] fill-current cursor-pointer" >
              <path d="M15 35.8C6.5 34.3 0 26.9 0 18 0 8.1 8.1 0 18 0s18 8.1 18 18c0 8.9-6.5 16.3-15 17.8l-1-.8h-4l-1 .8z"></path>
              <path className="text-white fill-current" d="M25 23l.8-5H21v-3.5c0-1.4.5-2.5 2.7-2.5H26V7.4c-1.3-.2-2.7-.4-4-.4-4.1 0-7 2.5-7 7v4h-4.5v5H15v12.7c1 .2 2 .3 3 .3s2-.1 3-.3V23h4z"></path>
           </svg>
           <div className="flex items-center bg-[#F0F2F5] rounded-full px-3 py-2.5 w-[240px]">
              <svg className="w-5 h-5 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input type="text" placeholder="Buscar en Facebook" className="bg-transparent outline-none text-[15px] w-full placeholder-gray-500" />
           </div>
         </div>
         {/* Centro - Iconos Desktop */}
         <div className="flex space-x-8">
            <div className="text-[#0866ff] border-b-2 border-[#0866ff] px-4 py-3"><svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.1L1 12h3v9h7v-6h2v6h7v-9h3L12 2.1zm0 2.69L19.5 12h-1.5v7h-5v-6h-2v6h-5v-7H4.5L12 4.79z"/></svg></div>
            <div className="text-gray-500 hover:bg-gray-100 px-4 py-3 rounded-lg"><svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg></div>
         </div>
         {/* Derecha */}
         <div className="flex items-center space-x-2 relative" ref={menuRef}>
            <div className="w-10 h-10 bg-[#e4e6eb] rounded-full flex items-center justify-center"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z"/></svg></div>
            
            <div 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-10 h-10 rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition relative"
            >
                <img src={profile.profilePic} className="w-full h-full object-cover" alt="profile" />
            </div>

            {showUserMenu && (
                <div className="absolute top-12 right-0 w-[300px] bg-white rounded-lg shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="flex items-center space-x-3 p-2 mb-2 shadow-sm rounded-lg hover:bg-gray-50 transition cursor-pointer" onClick={() => onNavigate('profile')}>
                        <img src={profile.profilePic} className="w-10 h-10 rounded-full object-cover" alt="" />
                        <div>
                            <p className="font-semibold text-[#050505]">{profile.name}</p>
                            <p className="text-sm text-gray-500">{isOwner ? 'Ver tu perfil' : 'Ver perfil'}</p>
                        </div>
                    </div>
                    <hr className="border-gray-200 my-1" />
                    
                    {isOwner ? (
                        <button onClick={() => { onLogout && onLogout(); setShowUserMenu(false); }} className="w-full text-left flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition">
                            <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            </div>
                            <span className="font-medium text-[#050505]">Cerrar sesión</span>
                        </button>
                    ) : (
                        // MODO VISITANTE: NO MOSTRAR BOTÓN DE LOGIN EXPLÍCITO
                        <div className="p-2 text-xs text-gray-400 text-center">
                            Facebook Clone © 2025
                        </div>
                    )}
                </div>
            )}
         </div>
      </div>

      {/* VISTA MÓVIL (Replicando Paco Show) */}
      <div className="flex md:hidden h-14 items-center justify-between px-3 bg-white border-b border-gray-200">
         <div className="flex items-center space-x-4 overflow-hidden">
             <button className="p-1 -ml-2" onClick={() => onNavigate('home')}>
                 <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
             </button>
             
             {/* Nombre truncado - TRUCO SECRETO AQUÍ: 5 Clicks para login */}
             <h1 
                className="font-bold text-[18px] text-black truncate max-w-[150px] select-none transition"
                onClick={handleSecretClick}
             >
                 {profile.name.split(' ').slice(0, 2).join(' ')} ...
             </h1>
         </div>

         <div className="flex items-center space-x-3">
             {/* Enlace de Enviar mensaje con MAILTO - Siempre visible */}
             <span 
                onClick={handleMessengerClick}
                className="text-[#0866ff] text-[16px] font-normal cursor-pointer hover:underline"
             >
                 Enviar mensaje
             </span>

             {/* Botón de Menú (Configuración / Estadísticas) - SOLO PARA DUEÑO */}
             {isOwner && (
                 <div className="relative" ref={configMenuRef}>
                     <button onClick={() => setShowConfigMenu(!showConfigMenu)} className="p-1">
                        <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                     </button>
                     
                     {showConfigMenu && (
                         <div className="absolute top-full right-0 mt-2 w-56 bg-white shadow-xl border border-gray-200 rounded-lg z-50 animate-in fade-in zoom-in-95 py-1">
                             <button onClick={() => handleConfigOption('Configuración')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 text-sm text-[#050505] font-semibold border-b border-gray-100">
                                 <span>⚙️</span>
                                 <span>Configuración</span>
                             </button>
                             <button onClick={() => handleConfigOption('Estadísticas')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 text-sm text-[#050505] font-semibold border-b border-gray-100">
                                 <span>📊</span>
                                 <span>Estadísticas</span>
                             </button>
                             
                             <button onClick={() => handleConfigOption('Cerrar sesión')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 text-sm text-red-600 font-semibold">
                                 <span>🚪</span>
                                 <span>Cerrar sesión</span>
                             </button>
                         </div>
                     )}
                 </div>
             )}

             {/* Lupa de búsqueda */}
             <button className="p-1">
                 <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
             </button>
             
             {/* Menú de usuario (Ya no muestra el botón de login para invitados) */}
             <button onClick={() => setShowUserMenu(!showUserMenu)} className="p-0">
                  {/* Icono invisible para mantener spacing si se desea, o simplemente oculto */}
             </button>
         </div>
         
         {/* Menu Movil Overlay (Usuario) - SOLO visible para dueño para cerrar sesión */}
         {showUserMenu && isOwner && (
             <div className="absolute top-14 right-2 w-64 bg-white shadow-xl border border-gray-200 rounded-lg p-2 z-50">
                 <button onClick={() => { onLogout && onLogout(); setShowUserMenu(false); }} className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 rounded-lg">
                    <span className="font-bold">Cerrar sesión</span>
                 </button>
             </div>
         )}
      </div>
    </header>
    </>
  );
}
