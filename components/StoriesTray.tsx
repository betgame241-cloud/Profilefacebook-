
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
  onShareStory?: (story: Story) => void;
}

export default function StoriesTray({ stories, profile, onStorySelect, onUpdateStoryPrivacy, isOwner, viewingStory, onCloseStory, onViewStory, onDeleteStory, onShareStory }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  
  // Filtrar mis historias y las de amigos
  const myStories = stories.filter(s => s.userName === profile.name);
  const myActiveStory = myStories.length > 0 ? myStories[myStories.length - 1] : null; 
  
  const friendStoriesMap = new Map();
  stories.filter(s => s.userName !== profile.name).forEach(story => {
      if (!friendStoriesMap.has(story.userName) || story.timestamp > friendStoriesMap.get(story.userName).timestamp) {
          friendStoriesMap.set(story.userName, story);
      }
  });
  const friendStories = Array.from(friendStoriesMap.values());

  useEffect(() => {
    if (viewingStory && viewingStory.mediaType === 'video' && videoRef.current) {
        setIsMuted(false);
        setIsPlaying(true);
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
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
      e.stopPropagation();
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
          if (window.confirm("¿Seguro que quieres eliminar esta historia?")) {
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

  const isViewingMyStory = viewingStory?.userName === profile.name;

  return (
    <div className="bg-white py-4 border-b border-gray-300 md:border-none md:bg-transparent">
        <div className="flex space-x-2 overflow-x-auto px-4 no-scrollbar pb-2 snap-x snap-mandatory">
        
        {/* TARJETA 1: CREAR HISTORIA (Diseño Exacto FB) */}
        <div 
            className="relative min-w-[105px] w-[105px] h-[190px] bg-white rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] border border-gray-200 cursor-pointer overflow-hidden flex flex-col shrink-0 snap-start transition-transform active:scale-95"
            onClick={() => {
                if (myActiveStory && !isOwner) {
                    onViewStory(myActiveStory);
                } else if (myActiveStory && isOwner) {
                    onViewStory(myActiveStory);
                } else if (!myActiveStory && isOwner) {
                    fileInputRef.current?.click();
                }
            }}
        >
            {/* Parte Superior: Imagen (65%) */}
            <div className="h-[65%] w-full relative overflow-hidden">
                {myActiveStory ? (
                    myActiveStory.mediaType === 'video' ? (
                        <video src={myActiveStory.imageUrl} className="w-full h-full object-cover" muted />
                    ) : (
                        <img src={myActiveStory.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition" alt="story" />
                    )
                ) : (
                    <img src={profile.profilePic} className="w-full h-full object-cover group-hover:scale-105 transition" alt="profile" />
                )}
                {myActiveStory && <div className="absolute inset-0 bg-black/10" />}
            </div>

            {/* Parte Inferior: Blanco (35%) */}
            <div className="flex-1 bg-white relative flex flex-col justify-end items-center pb-2">
                {/* Botón Flotante */}
                <div className={`absolute -top-5 left-1/2 -translate-x-1/2 rounded-full p-1 border-[4px] border-white flex items-center justify-center ${myActiveStory ? 'bg-white' : 'bg-[#0866ff]'}`}>
                    {myActiveStory ? (
                        // Si hay historia: Miniatura del anillo
                       <div className="w-7 h-7 rounded-full border-2 border-[#0866ff] p-[1px]">
                           <img src={profile.profilePic} className="w-full h-full rounded-full object-cover" />
                       </div>
                    ) : (
                        // Si no hay historia: Cruz Blanca
                       <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v12m6-6H6" /></svg>
                    )}
                </div>
                <span className="font-semibold text-[13px] text-[#050505] text-center leading-tight mt-3">
                    Crear historia
                </span>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
        </div>

        {/* TARJETAS DE AMIGOS */}
        {friendStories.map((story) => (
            <div 
                key={story.id} 
                onClick={() => onViewStory(story)} 
                className="relative min-w-[105px] w-[105px] h-[190px] bg-gray-100 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] border border-gray-200 cursor-pointer overflow-hidden shrink-0 snap-start group transition-transform active:scale-95"
            >
                {story.mediaType === 'video' ? (
                    <video src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" muted autoPlay loop playsInline webkit-playsinline="true" />
                ) : (
                    <img src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" alt="story" />
                )}
                
                {/* Gradiente sutil abajo */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60 pointer-events-none"></div>
                
                {/* Aro Azul FB */}
                <div className="absolute top-3 left-3 w-10 h-10 rounded-full p-[2px] border-[3px] border-[#0866ff] bg-transparent z-10">
                    <div className="w-full h-full rounded-full border border-white overflow-hidden bg-gray-200">
                         <img src={story.userAvatar} className="w-full h-full object-cover" alt="avatar" />
                    </div>
                </div>
                
                <p className="absolute bottom-2 left-2 right-2 text-white text-[12px] font-bold leading-tight truncate drop-shadow-md z-10">
                    {story.userName}
                </p>
            </div>
        ))}

        {/* --- VISOR DE HISTORIAS --- */}
        {viewingStory && (
            <div className="fixed inset-0 z-[2000] bg-black flex items-center justify-center animate-fade-in overflow-hidden">
                <div className="absolute inset-0 z-0 opacity-40 blur-3xl scale-125 pointer-events-none">
                    {viewingStory.mediaType === 'video' ? (
                        <video src={viewingStory.imageUrl} className="w-full h-full object-cover" muted />
                    ) : (
                        <img src={viewingStory.imageUrl} className="w-full h-full object-cover" alt="" />
                    )}
                </div>
                
                {/* UI SUPERIOR */}
                <div className="absolute top-0 left-0 right-0 p-3 z-50 flex flex-col bg-gradient-to-b from-black/60 to-transparent pt-safe">
                    <div className="flex space-x-1 mb-3">
                        <div className="h-0.5 flex-grow bg-white/30 rounded-full overflow-hidden">
                            <div className="h-full bg-white animate-progress"></div>
                        </div>
                    </div>

                    <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-3">
                            <img src={viewingStory.userAvatar} className="w-9 h-9 rounded-full border border-white/20" alt="av" />
                            <div className="text-white">
                                <p className="font-semibold text-sm leading-none flex items-center gap-1">
                                    {viewingStory.userName} 
                                    <span className="opacity-60 text-xs font-normal">12h</span>
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            {isOwner && isViewingMyStory && (
                                <button onClick={handleDeleteCurrentStory} className="text-white"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
                            )}
                            <button onClick={onCloseStory} className="text-white"><svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                        </div>
                    </div>
                </div>
            
                <div className="relative w-full h-full md:max-w-[450px] md:rounded-lg overflow-hidden flex items-center justify-center z-10" onClick={togglePlay}>
                    {viewingStory.mediaType === 'video' ? (
                        <>
                        <video ref={videoRef} key={viewingStory.id} src={viewingStory.imageUrl} className="w-full h-full object-contain" playsInline webkit-playsinline="true" loop muted={false} />
                        {isMuted && <button onClick={toggleMute} className="absolute top-1/2 left-1/2 -translate-x-1/2 bg-black/50 p-3 rounded-full text-white"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73 4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg></button>}
                        </>
                    ) : (
                        <img src={viewingStory.imageUrl} className="w-full h-full object-contain" alt="viewer" />
                    )}

                    {viewingStory.link && (
                        <div className="absolute bottom-28 left-0 right-0 flex justify-center z-[100] animate-bounce">
                            <a href={viewingStory.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="bg-white text-black font-semibold py-2 px-6 rounded-full shadow-lg text-sm flex items-center gap-2">
                                <span>Ver más</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                            </a>
                        </div>
                    )}
                </div>

                <div className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/80 to-transparent flex items-center gap-3 z-50 pb-8 md:pb-4" onClick={(e) => e.stopPropagation()}>
                    <input type="text" placeholder="Envía un mensaje" className="bg-transparent border border-white/60 rounded-full px-4 py-2.5 text-white placeholder-white/80 w-full text-sm font-medium focus:border-white outline-none" />
                    <button className="text-2xl active:scale-90 transition">❤️</button>
                    <button className="text-2xl active:scale-90 transition">👍</button>
                    {isOwner && onShareStory && (
                        <button onClick={handleShareClick} className="text-white p-1"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg></button>
                    )}
                </div>
            </div>
        )}
        </div>
    </div>
  );
}
