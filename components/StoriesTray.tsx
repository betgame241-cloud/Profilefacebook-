
import React, { useState, useEffect, useRef } from 'react';
import { Story, ProfileData, PrivacyLevel } from '../types';

interface Props {
  stories: Story[];
  profile: ProfileData;
  onStorySelect: (file: File) => void; 
  onUpdateStoryPrivacy: (id: string, privacy: PrivacyLevel) => void;
  onAddPost?: (content: string, media?: { type: 'image' | 'video', url: string }) => void; 
  isOwner: boolean;
  viewingStory: Story | null; 
  onCloseStory: () => void; 
  onViewStory: (story: Story) => void; 
  onDeleteStory?: (id: string) => void;
  onShareStory?: (story: Story) => void; // Nueva prop
}

export default function StoriesTray({ stories, profile, onStorySelect, onUpdateStoryPrivacy, isOwner, viewingStory, onCloseStory, onViewStory, onDeleteStory, onShareStory }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  
  // Filtrar mis historias y las de amigos
  const myStories = stories.filter(s => s.userName === profile.name);
  const myActiveStory = myStories.length > 0 ? myStories[myStories.length - 1] : null; // Mostrar la última
  
  // Agrupar historias por usuario (para no mostrar duplicados en el tray)
  const friendStoriesMap = new Map();
  stories.filter(s => s.userName !== profile.name).forEach(story => {
      // Solo guardar la más reciente de cada usuario
      if (!friendStoriesMap.has(story.userName) || story.timestamp > friendStoriesMap.get(story.userName).timestamp) {
          friendStoriesMap.set(story.userName, story);
      }
  });
  const friendStories = Array.from(friendStoriesMap.values());

  // Efecto para manejar la reproducción de video cuando se abre el visor
  useEffect(() => {
    if (viewingStory && viewingStory.mediaType === 'video' && videoRef.current) {
        setIsMuted(false);
        setIsPlaying(true);
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                // Si falla el autoplay con sonido, intentar muted (política de navegadores móviles)
                if (videoRef.current) {
                    videoRef.current.muted = true;
                    setIsMuted(true);
                    videoRef.current.play().catch(e => console.error("Error reproduciendo video:", e));
                }
            });
        }
    }
  }, [viewingStory]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onStorySelect(file);
      e.target.value = '';
    }
  };

  const togglePlay = (e: React.MouseEvent) => {
      e.stopPropagation(); // Evitar que cierre o haga otra cosa
      if (videoRef.current) {
          if (videoRef.current.paused) {
              videoRef.current.play();
              setIsPlaying(true);
          } else {
              videoRef.current.pause();
              setIsPlaying(false);
          }
      }
  };

  const toggleMute = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (videoRef.current) {
          videoRef.current.muted = !videoRef.current.muted;
          setIsMuted(videoRef.current.muted);
      }
  };

  const handleDeleteCurrentStory = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (viewingStory && onDeleteStory) {
          if (window.confirm("¿Seguro que quieres eliminar esta historia? Esta acción no se puede deshacer.")) {
              onDeleteStory(viewingStory.id);
              onCloseStory();
          }
      }
  };
  
  const handleShareClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (viewingStory && onShareStory) {
          onShareStory(viewingStory);
          onCloseStory();
      }
  };

  // Determinar si la historia que se está viendo es mía
  const isViewingMyStory = viewingStory?.userName === profile.name;

  return (
    <div className="flex space-x-2 overflow-x-auto pb-4 pt-2 no-scrollbar px-1 relative z-0">
      
      {/* TARJETA 1: CREAR HISTORIA / TU HISTORIA */}
      <div 
        className="relative min-w-[110px] w-[110px] h-[200px] md:min-w-[140px] md:w-[140px] md:h-[250px] bg-white rounded-xl shadow-sm border border-gray-200 cursor-pointer overflow-hidden flex flex-col group shrink-0 transition-transform active:scale-95"
        onClick={() => {
            if (myActiveStory && !isOwner) {
                // Visitante viendo historia
                onViewStory(myActiveStory);
            } else if (myActiveStory && isOwner) {
                // Dueño viendo su propia historia
                 onViewStory(myActiveStory);
            } else if (!myActiveStory && isOwner) {
                // Dueño creando nueva historia
                fileInputRef.current?.click();
            }
        }}
      >
        <div className="h-[65%] w-full overflow-hidden relative">
            {myActiveStory ? (
                 myActiveStory.mediaType === 'video' ? (
                     <video src={myActiveStory.imageUrl} className="w-full h-full object-cover" muted autoPlay loop playsInline webkit-playsinline="true" />
                 ) : (
                     <img src={myActiveStory.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="story" />
                 )
            ) : (
                <img src={profile.profilePic} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="profile" />
            )}
            
            {/* Overlay oscuro si es tu historia para destacar el texto */}
            {myActiveStory && <div className="absolute inset-0 bg-black/20"></div>}
        </div>

        <div className="flex-1 bg-white relative flex flex-col justify-end items-center pb-3">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#0866ff] rounded-full p-1 border-[4px] border-white flex items-center justify-center">
                {myActiveStory ? (
                   // Icono de Ojo si ya hay historia
                   <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                ) : (
                   // Icono de Más si no hay historia
                   <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                )}
            </div>
            <span className="font-semibold text-[13px] text-[#050505] text-center leading-tight">
                {myActiveStory ? "Tu historia" : "Crear historia"}
            </span>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
      </div>

      {/* TARJETAS DE AMIGOS */}
      {friendStories.map((story) => (
        <div 
            key={story.id} 
            onClick={() => onViewStory(story)} 
            className="relative min-w-[110px] w-[110px] h-[200px] md:min-w-[140px] md:w-[140px] md:h-[250px] bg-gray-100 rounded-xl shadow-sm border border-gray-200 cursor-pointer overflow-hidden shrink-0 group transition-transform active:scale-95"
        >
            {story.mediaType === 'video' ? (
                <video src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" muted autoPlay loop playsInline webkit-playsinline="true" />
            ) : (
                <img src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="story" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none"></div>
            <div className="absolute top-3 left-3 w-10 h-10 rounded-full border-[4px] border-[#0866ff] overflow-hidden bg-white z-10 shadow-sm">
                <img src={story.userAvatar} className="w-full h-full object-cover" alt="avatar" />
            </div>
            <p className="absolute bottom-3 left-3 right-3 text-white text-[13px] font-bold leading-tight truncate drop-shadow-md z-10">
                {story.userName}
            </p>
        </div>
      ))}

      {/* --- VISOR DE HISTORIAS (FULL SCREEN) --- */}
      {viewingStory && (
        <div className="fixed inset-0 z-[2000] bg-black flex items-center justify-center animate-fade-in overflow-hidden">
            
            {/* FONDO BLURREADO (Para evitar color negro solido) */}
            <div className="absolute inset-0 z-0 opacity-50 blur-3xl scale-125 pointer-events-none">
                 {viewingStory.mediaType === 'video' ? (
                     <video src={viewingStory.imageUrl} className="w-full h-full object-cover" muted />
                 ) : (
                     <img src={viewingStory.imageUrl} className="w-full h-full object-cover" alt="" />
                 )}
            </div>
            
            {/* CONTROLES SUPERIORES */}
            <div className="absolute top-0 left-0 right-0 p-4 z-50 flex flex-col bg-gradient-to-b from-black/60 to-transparent pt-6 md:pt-4">
                 {/* Barra de Progreso */}
                <div className="flex space-x-1 mb-3">
                    <div className="h-1 flex-grow bg-white/30 rounded-full overflow-hidden">
                        <div className="h-full bg-white animate-progress"></div>
                    </div>
                </div>

                <div className="flex justify-between items-start">
                    {/* Info Usuario */}
                    <div className="flex items-center space-x-3">
                        <img src={viewingStory.userAvatar} className="w-10 h-10 rounded-full border border-white/50 shadow-md bg-gray-700 object-cover" alt="av" />
                        <div className="text-white drop-shadow-md">
                            <p className="font-bold text-sm leading-none">{viewingStory.userName}</p>
                            <div className="flex items-center space-x-1 text-xs text-white/80 mt-1">
                                <span>Hace un momento</span>
                                <span>•</span>
                                <span>{viewingStory.privacy === 'public' ? '🌎' : '👥'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Botones de acción (Cerrar / Eliminar) */}
                    <div className="flex items-center space-x-3">
                        {/* BOTÓN ELIMINAR (Solo dueño) */}
                        {isOwner && isViewingMyStory && (
                            <button 
                                onClick={handleDeleteCurrentStory}
                                className="text-white p-2 hover:bg-white/20 rounded-full transition"
                                title="Eliminar historia"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        )}
                        
                        {/* Botón Cerrar */}
                        <button onClick={onCloseStory} className="text-white p-2 hover:bg-white/20 rounded-full transition">
                             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            </div>
          
          <div className="relative w-full h-full md:w-auto md:max-w-[500px] md:h-full md:max-h-[850px] md:rounded-xl overflow-hidden shadow-2xl flex items-center justify-center z-10 bg-black/20 backdrop-blur-sm" onClick={togglePlay}>
            
            {/* Contenido (Video o Imagen) - Object Contain para ver completo */}
            {viewingStory.mediaType === 'video' ? (
                  <>
                  <video 
                    ref={videoRef}
                    key={viewingStory.id}
                    src={viewingStory.imageUrl} 
                    className="w-full h-full object-contain max-h-[100vh]" 
                    playsInline 
                    webkit-playsinline="true"
                    loop 
                    muted={false}
                  />
                  {/* Botón de Mute */}
                  {isMuted && (
                      <button 
                        onClick={toggleMute} 
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/50 p-4 rounded-full text-white backdrop-blur-sm z-30 pointer-events-auto"
                      >
                         <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                      </button>
                  )}
                  </>
            ) : (
                <img src={viewingStory.imageUrl} className="w-full h-full object-contain max-h-[100vh]" alt="viewer" />
            )}

            {/* ENLACE (Botón prominente tipo Pill) */}
            {viewingStory.link && (
                <div className="absolute bottom-24 left-0 right-0 flex justify-center z-[100] pointer-events-auto animate-bounce">
                    <a 
                        href={viewingStory.link} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white/90 hover:bg-white text-black font-bold py-2.5 px-6 rounded-full shadow-lg border border-gray-200 flex items-center space-x-2 transform hover:scale-105 transition"
                    >
                        <span className="text-sm">Ver enlace</span>
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                    </a>
                </div>
            )}
            
            {/* Barra inferior de acciones */}
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/90 to-transparent flex items-center space-x-3 z-50 pb-8 md:pb-4 pointer-events-auto" onClick={(e) => e.stopPropagation()}>
               <input type="text" placeholder="Enviar mensaje..." className="bg-transparent border border-white/50 rounded-full px-4 py-2.5 text-white placeholder-white/70 w-full outline-none focus:border-white focus:bg-white/10 transition" />
               <button className="text-white text-3xl active:scale-90 transition transform hover:scale-110">❤️</button>
               <button className="text-white text-3xl active:scale-90 transition transform hover:scale-110">👍</button>
               
               {/* BOTÓN DE COMPARTIR (Flecha) */}
               {isOwner && onShareStory && (
                   <button 
                       onClick={handleShareClick}
                       className="text-white p-2 hover:bg-white/20 rounded-full transition active:scale-90"
                       title="Compartir en Noticias"
                   >
                       <svg className="w-8 h-8 -rotate-12" fill="currentColor" viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>
                   </button>
               )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
