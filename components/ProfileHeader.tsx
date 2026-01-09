
import React, { useRef, useState, useEffect } from 'react';
import { ProfileData, TabType, PrivacyLevel, Story } from '../types';

interface Props {
  profile: ProfileData;
  onUpdate: (data: Partial<ProfileData>) => void;
  onUpdateImage: (type: 'cover' | 'profile', url: string) => void; 
  onOpenChat: () => void;
  onStorySelect: (file: File) => void; 
  hasStories: boolean;
  myStory: Story | null; 
  onViewStory: (story: Story) => void; 
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isOwner: boolean;
  onToggleOwnerMode?: () => void;
}

export default function ProfileHeader({ profile, onUpdate, onUpdateImage, onOpenChat, onStorySelect, hasStories, myStory, onViewStory, activeTab, setActiveTab, isOwner, onToggleOwnerMode }: Props) {
  // Estados para edición de nombre
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(profile.name);

  // Estados para edición de biografía
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [tempBio, setTempBio] = useState(profile.bio);

  // Estados para edición de seguidores
  const [isEditingStats, setIsEditingStats] = useState(false);
  const [tempFollowers, setTempFollowers] = useState(profile.followers);
  const [tempFollowing, setTempFollowing] = useState(profile.following);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false); 
  
  const coverInputRef = useRef<HTMLInputElement>(null);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const storyInputRef = useRef<HTMLInputElement>(null); 
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Sincronizar estados temporales si cambian externamente
  useEffect(() => {
    setTempName(profile.name);
  }, [profile.name]);

  useEffect(() => {
    setTempBio(profile.bio);
  }, [profile.bio]);

  useEffect(() => {
    setTempFollowers(profile.followers);
    setTempFollowing(profile.following);
  }, [profile.followers, profile.following]);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'profile') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
          const url = reader.result as string;
          onUpdateImage(type, url);
      };
      reader.readAsDataURL(file);
      e.target.value = ''; 
    }
  };

  const handleStoryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        onStorySelect(file); 
    }
    e.target.value = '';
  };

  const handleSaveName = () => {
      if (tempName.trim()) {
          onUpdate({ name: tempName });
          setIsEditingName(false);
      }
  };

  const handleSaveBio = () => {
    onUpdate({ bio: tempBio });
    setIsEditingBio(false);
  };

  const handleSaveStats = () => {
    onUpdate({ followers: tempFollowers, following: tempFollowing });
    setIsEditingStats(false);
  };

  const tabs = [
    { id: 'posts', label: 'Publicaciones' },
    { id: 'about', label: 'Acerca de' },
    { id: 'photos', label: 'Fotos' },
    { id: 'reels', label: 'Reels' },
  ];

  const handleProfileClick = () => {
      if (myStory) onViewStory(myStory);
      else if (isOwner) profileInputRef.current?.click();
  };

  const handleCopyLink = () => {
    // Generar URL PÚBLICA (Eliminar parámetros de admin si existen)
    const url = new URL(window.location.href);
    url.searchParams.delete('admin'); 
    const publicUrl = url.toString();
    
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(publicUrl).then(() => {
            alert(`¡Enlace copiado al portapapeles!\n\n${publicUrl}\n\nPuedes compartir este enlace con tus amigos para que vean tu perfil público.`);
        }).catch(() => {
            prompt("Copia este enlace para compartir tu perfil:", publicUrl);
        });
    } else {
        prompt("Copia este enlace para compartir tu perfil:", publicUrl);
    }
    setShowMoreMenu(false);
  };

  const MenuItem = ({ icon, label, onClick, sublabel }: any) => (
    <button onClick={onClick} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 transition active:bg-gray-200">
        <div className="text-xl text-gray-800 w-8 flex justify-center">{icon}</div>
        <div className="flex flex-col">
            <span className="font-semibold text-[#050505] text-[15px]">{label}</span>
            {sublabel && <span className="text-xs text-gray-500">{sublabel}</span>}
        </div>
    </button>
  );

  const profileCursor = (myStory || isOwner) ? 'cursor-pointer' : 'cursor-default';

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 overflow-visible relative pb-0">
      
      {/* SIMULACIÓN DE REDIRECCIÓN */}
      {isRedirecting && (
          <div className="fixed inset-0 bg-white z-[300] flex flex-col items-center justify-center animate-in fade-in">
              <div className="w-16 h-16 border-4 border-gray-100 border-t-[#0866ff] rounded-full animate-spin mb-6"></div>
              <div className="flex flex-col items-center space-y-2">
                  <p className="text-gray-900 font-bold text-lg">Facebook</p>
                  <p className="text-gray-500 font-medium text-sm">Cargando...</p>
              </div>
          </div>
      )}

      {/* Portada */}
      <div className="relative h-[150px] md:h-[300px] lg:h-[350px] bg-gray-300 group">
        <img src={profile.coverPhoto} className="w-full h-full object-cover" alt="Cover" />
        
        {isOwner && (
          <div className="absolute bottom-4 right-4 z-[40]">
              <button 
                onClick={(e) => {
                    e.stopPropagation(); 
                    coverInputRef.current?.click();
                }} 
                className="bg-white hover:bg-gray-100 text-[#050505] px-3 py-1.5 md:px-4 md:py-2 rounded-md font-bold text-sm shadow-sm flex items-center space-x-2 transition cursor-pointer border border-gray-300 md:border-none"
              >
                <svg className="w-5 h-5 md:w-5 md:h-5 fill-current" viewBox="0 0 24 24"><path d="M19 19H5V8h14m-3-7v2H8V1H5v2H2v14h3v2h14v-2h3V6h-3V1m-1 9a3 3 0 1 0 3 3 3 3 0 0 0-3-3M6 1h2v2H6zm0 14h2v2H6z"/></svg>
                <span className="inline">Editar portada</span>
              </button>
          </div>
        )}
        <input type="file" ref={coverInputRef} onChange={(e) => handleFileChange(e, 'cover')} style={{display: 'none'}} accept="image/*" />
      </div>

      <div className="px-4 max-w-[1000px] mx-auto pb-0 relative">
        <div className="flex flex-col items-start -mt-[75px] md:-mt-[90px] mb-3 relative z-20">
            {/* Foto de Perfil */}
            <div className="relative group">
                <div 
                  onClick={handleProfileClick}
                  className={`w-[150px] h-[150px] md:w-[170px] md:h-[170px] rounded-full p-[3px] bg-white relative ${profileCursor} hover:brightness-95 transition`}
                >
                  <div className={`absolute inset-0 rounded-full transition-all duration-300 ${myStory ? 'ring-4 ring-[#0866ff] ring-offset-2 ring-offset-white' : 'ring-4 ring-white'}`}></div>
                  <img src={profile.profilePic} className="w-full h-full rounded-full object-cover border border-gray-200 relative z-10" alt="Profile" />
                </div>
                
                {isOwner && (
                    <div 
                        onClick={(e) => { e.stopPropagation(); profileInputRef.current?.click(); }} 
                        className="absolute bottom-2 right-2 md:bottom-3 md:right-3 bg-[#E4E6EB] hover:bg-[#D8DADF] p-2 md:p-2.5 rounded-full cursor-pointer z-[50] shadow-sm border-[2px] border-white flex items-center justify-center transition"
                        title="Cambiar foto de perfil"
                    >
                        <svg className="w-5 h-5 md:w-6 md:h-6 text-[#050505]" fill="currentColor" viewBox="0 0 24 24"><path d="M19 19H5V8h14m-3-7v2H8V1H5v2H2v14h3v2h14v-2h3V6h-3V1m-1 9a3 3 0 1 0 3 3 3 3 0 0 0-3-3M6 1h2v2H6zm0 14h2v2H6z"/></svg>
                    </div>
                )}
            </div>
            
            <input type="file" ref={profileInputRef} onChange={(e) => handleFileChange(e, 'profile')} style={{display: 'none'}} accept="image/*" />
            <input type="file" ref={storyInputRef} onChange={handleStoryFileChange} style={{display: 'none'}} accept="image/*,video/*" />

            {/* Nombre y Edición */}
            <div className="mt-3 text-left w-full flex flex-col md:flex-row md:items-center">
                 <div className="flex flex-wrap items-center gap-1">
                     {isEditingName ? (
                         <div className="flex items-center gap-2 animate-in fade-in">
                             <input 
                                type="text" 
                                value={tempName} 
                                onChange={(e) => setTempName(e.target.value)} 
                                className="text-[24px] md:text-[28px] font-bold text-[#050505] border-b-2 border-[#0866ff] outline-none bg-transparent min-w-[200px]"
                                autoFocus
                             />
                             <button onClick={handleSaveName} className="bg-[#0866ff] text-white p-1.5 rounded-md hover:bg-blue-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                             </button>
                             <button onClick={() => { setIsEditingName(false); setTempName(profile.name); }} className="bg-gray-200 text-gray-700 p-1.5 rounded-md hover:bg-gray-300">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                             </button>
                         </div>
                     ) : (
                         <h1 className="text-[28px] md:text-[32px] font-bold text-[#050505] leading-tight mr-1 flex items-center">
                            {profile.name}
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-[#0866ff] ml-1">
                              <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.352-.272-2.636-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                            </svg>
                            {isOwner && (
                                <button onClick={() => setIsEditingName(true)} className="ml-2 p-1.5 text-gray-500 hover:bg-gray-200 rounded-full transition">
                                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                </button>
                            )}
                         </h1>
                     )}
                 </div>
            </div>

            {/* SECCIÓN SEGUIDORES */}
            {isEditingStats ? (
                <div className="flex flex-wrap items-center gap-2 mt-2 animate-in fade-in bg-white border border-blue-200 p-2 rounded-lg shadow-sm w-full md:w-auto">
                    <div className="flex items-center space-x-1">
                        <input 
                            value={tempFollowers} 
                            onChange={(e) => setTempFollowers(e.target.value)} 
                            className="w-24 border-b border-[#0866ff] bg-gray-50 px-1 outline-none font-bold text-black text-[15px]" 
                            autoFocus
                        />
                        <span className="text-[13px] text-gray-500 uppercase font-bold">Seguidores</span>
                    </div>
                    <span className="text-gray-300">|</span>
                    <div className="flex items-center space-x-1">
                        <input 
                            value={tempFollowing} 
                            onChange={(e) => setTempFollowing(e.target.value)} 
                            className="w-24 border-b border-[#0866ff] bg-gray-50 px-1 outline-none font-bold text-black text-[15px]" 
                        />
                        <span className="text-[13px] text-gray-500 uppercase font-bold">Seguidos</span>
                    </div>
                    <div className="flex items-center ml-auto space-x-1">
                        <button onClick={handleSaveStats} className="bg-[#0866ff] text-white p-1 rounded-md hover:bg-blue-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></button>
                        <button onClick={() => setIsEditingStats(false)} className="bg-gray-200 text-gray-600 p-1 rounded-md hover:bg-gray-300"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                    </div>
                </div>
            ) : (
                <div className="flex items-center space-x-1 mt-1 text-[#65676b] font-normal text-[15px] group/stats relative">
                    <span className="font-bold text-black">{profile.followers}</span>
                    <span>seguidores</span>
                    <span className="text-gray-500">•</span>
                    <span className="font-bold text-black">{profile.following}</span>
                    <span>seguidos</span>
                    {isOwner && <button onClick={() => setIsEditingStats(true)} className="ml-2 opacity-100 md:opacity-0 group-hover/stats:opacity-100 transition p-1.5 hover:bg-gray-200 rounded-full text-gray-500"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>}
                </div>
            )}
            
            {/* BIOGRAFÍA */}
            {isEditingBio ? (
                <div className="mt-3 w-full max-w-2xl animate-in fade-in">
                    <textarea value={tempBio} onChange={(e) => setTempBio(e.target.value)} className="w-full border-2 border-[#0866ff] rounded-lg p-3 text-[15px] text-[#050505] outline-none bg-blue-50/30 resize-none shadow-inner" rows={3} autoFocus />
                    <div className="flex justify-end space-x-2 mt-2">
                        <button onClick={() => { setIsEditingBio(false); setTempBio(profile.bio); }} className="px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-md transition">Cancelar</button>
                        <button onClick={handleSaveBio} className="px-4 py-1.5 text-sm font-semibold text-white bg-[#0866ff] hover:bg-blue-600 rounded-md transition shadow-sm">Guardar</button>
                    </div>
                </div>
            ) : (
                <div className="mt-3 text-[15px] text-[#050505] leading-snug max-w-2xl font-normal relative group/bio pr-8 min-h-[30px] flex items-center">
                    {profile.bio ? <span className="whitespace-pre-wrap">{profile.bio}</span> : isOwner && <span className="text-gray-400 italic cursor-pointer" onClick={() => setIsEditingBio(true)}>Agregar biografía...</span>}
                    {isOwner && <button onClick={() => setIsEditingBio(true)} className="absolute right-full top-0 md:right-auto md:left-full md:ml-2 opacity-100 md:opacity-0 group-hover/bio:opacity-100 transition p-1.5 hover:bg-gray-200 rounded-full text-gray-500"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>}
                </div>
            )}
        </div>

        <div className="flex space-x-2 mb-4 w-full mt-4">
            {isOwner ? (
                <>
                <button onClick={() => storyInputRef.current?.click()} className="flex-1 bg-[#0866ff] text-white h-[40px] rounded-lg font-bold flex items-center justify-center space-x-1.5 active:scale-95 transition hover:bg-blue-600">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>
                    <span>Agregar a historia</span>
                </button>
                <button className="flex-1 bg-[#e4e6eb] text-[#050505] h-[40px] rounded-lg font-bold flex items-center justify-center space-x-1.5 active:scale-95 transition hover:bg-gray-300">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                    <span>Editar perfil</span>
                </button>
                </>
            ) : (
                <>
                <button className="flex-1 bg-[#0866ff] text-white h-[40px] rounded-lg font-bold flex items-center justify-center space-x-1.5 active:scale-95 transition hover:bg-blue-600">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    <span>Seguir</span>
                </button>
                <button className="flex-1 bg-[#e4e6eb] text-[#050505] h-[40px] rounded-lg font-bold flex items-center justify-center space-x-1.5 active:scale-95 transition hover:bg-gray-300">
                     <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
                    <span>Mensaje</span>
                </button>
                </>
            )}

            {/* MENÚ DE TRES PUNTOS (UNIFICADO PARA DUEÑO Y VISITANTE) */}
            <div className="relative" ref={moreMenuRef}>
                <button 
                    onClick={() => setShowMoreMenu(!showMoreMenu)} 
                    className={`w-[48px] h-[40px] bg-[#e4e6eb] text-[#050505] rounded-lg flex items-center justify-center font-bold text-xl active:scale-95 transition hover:bg-gray-300 ${showMoreMenu ? 'bg-gray-300' : ''}`}
                >
                   •••
                </button>

                {showMoreMenu && (
                    <div className="absolute top-full right-0 mt-2 w-[320px] bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 py-2">
                        
                        {isOwner ? (
                            <>
                                <MenuItem icon="⚙️" label="Configuración de seguimiento" />
                                <MenuItem icon="⚠️" label="Estado de la cuenta" />
                                <MenuItem icon="🗄️" label="Archivo" />
                                <MenuItem icon="👁️" label="Ver como" onClick={() => { setShowMoreMenu(false); onToggleOwnerMode && onToggleOwnerMode(); }} sublabel="Ver cómo ven los demás tu perfil" />
                                <MenuItem icon="📝" label="Registro de actividad" />
                                <MenuItem icon="🔒" label="Revisión de privacidad" />
                                
                                <div className="border-t border-gray-200 mt-2 pt-3 px-4 pb-2">
                                    <h3 className="font-bold text-[#050505] text-[17px] mb-1">Enlace a tu perfil</h3>
                                    <p className="text-xs text-gray-500 mb-3 break-all">El enlace personalizado de tu perfil es www.facebook.com/{profile.username}</p>
                                    <button onClick={handleCopyLink} className="w-full border border-gray-300 rounded-md py-2 font-semibold text-[#050505] hover:bg-gray-50 transition mb-2">
                                        Copiar enlace
                                    </button>
                                </div>
                            </>
                        ) : (
                             <>
                                <MenuItem icon="📞" label="Llamada de audio" />
                                <MenuItem icon="📹" label="Videollamada" />
                                <MenuItem icon="🔍" label="Buscar" />
                                <MenuItem icon="📢" label="Reportar perfil" />
                                <MenuItem icon="🚫" label="Bloquear" />
                                
                                <div className="border-t border-gray-200 mt-2 pt-3 px-4 pb-2">
                                    <h3 className="font-bold text-[#050505] text-[17px] mb-1">Enlace del perfil de {profile.name.split(' ')[0]}</h3>
                                    <p className="text-xs text-gray-500 mb-3 break-all">https://www.facebook.com/{profile.username}</p>
                                    <button onClick={handleCopyLink} className="w-full border border-gray-300 rounded-md py-2 font-semibold text-[#050505] hover:bg-gray-50 transition mb-2">
                                        Copiar enlace
                                    </button>
                                </div>
                             </>
                        )}
                    </div>
                )}
            </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar border-t border-gray-300">
          {tabs.map((tab) => (
            <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`py-3 px-4 font-semibold text-[15px] hover:bg-gray-50 transition relative whitespace-nowrap ${activeTab === tab.id ? 'text-[#0866ff] border-b-[3px] border-[#0866ff] text-[#0866ff]' : 'text-[#65676b]'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
