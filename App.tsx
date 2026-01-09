
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import ProfileHeader from './components/ProfileHeader';
import Sidebar from './components/Sidebar';
import Feed from './components/Feed';
import StoriesTray from './components/StoriesTray';
import Login from './components/Login'; 
import StatsModal from './components/StatsModal'; 
import BottomNav from './components/BottomNav';
import { Post, ProfileData, Story, TabType, PrivacyLevel, GlobalView, StatsData } from './types';
import { getData, saveData } from './services/db';

// --- DATOS SEMILLA: PACO SHOW ---
const INITIAL_PROFILE: ProfileData = {
  name: "Paco Show Comediante",
  username: "pacoshowoficial",
  bio: "Comediante, Mexicano Con Varios Años En Este Medio Besos en El Llamamoscas 😘",
  profilePic: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=800&auto=format&fit=crop", 
  coverPhoto: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1600&auto=format&fit=crop", 
  followers: "12,4 M", 
  following: "270",
  messengerLink: "pacoshow",
  intro: {
    category: "Comediante · Artista",
    rating: "Recomendado por el 98% de la gente",
    work: "Trabaja en Televisa Monterrey",
    education: "Universidad de la Comedia",
    location: "Monterrey, Nuevo León",
    status: "Soltero",
    joinedDate: "Se unió en 2012",
    website: "linktr.ee/fechaspacoshow"
  },
  friends: [
    { id: 'f1', name: "Franco Escamilla", avatar: "https://upload.wikimedia.org/wikipedia/commons/e/e4/Franco_Escamilla.jpg", active: true },
    { id: 'f2', name: "La Mole", avatar: "https://pbs.twimg.com/profile_images/1547034446342688769/WlXw6J6v_400x400.jpg", active: true },
    { id: 'f3', name: "Mike Salazar", avatar: "https://yt3.googleusercontent.com/ytc/AIdro_kX4T7J8q5l7qX8x1_y2x3z4_5w6v7_8_9_0=s900-c-k-c0x00ffffff-no-rj" }
  ],
  photos: [
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=500",
    "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=500",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=500",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=500",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=500",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=500"
  ]
};

const INITIAL_STORIES: Story[] = [
    {
        id: 'story_paco_1',
        userAvatar: INITIAL_PROFILE.profilePic,
        userName: INITIAL_PROFILE.name, 
        imageUrl: "https://images.unsplash.com/photo-1516280440614-6697288d5d38?q=80&w=600&auto=format&fit=crop", 
        mediaType: 'image',
        timestamp: Date.now(),
        privacy: 'public'
    }
];

const INITIAL_POSTS: Post[] = [
  {
    id: 'post_paco_1',
    author: INITIAL_PROFILE.name,
    avatar: INITIAL_PROFILE.profilePic,
    content: "¡Gracias a toda la raza de Monterrey por el sold out de anoche! 🔥 Nos vemos en la próxima fecha. #PacoShow #Comedia",
    timestamp: "2 h",
    likes: 1250,
    comments: 45,
    userReaction: null,
    image: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=800&auto=format&fit=crop", 
    commentsList: []
  },
  {
    id: 'post_paco_2',
    author: INITIAL_PROFILE.name,
    avatar: INITIAL_PROFILE.profilePic,
    content: "Besos en el llamamoscas 😘 ¿Quién para una carnita asada?",
    timestamp: "Ayer a las 18:30",
    likes: 3400,
    comments: 120,
    userReaction: null,
    image: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=800&auto=format&fit=crop", 
    commentsList: []
  }
];

const INITIAL_STATS: StatsData = {
    reach: { value: "12,4 M", percentage: "+15%", trend: "up" },
    engagement: { value: "1,2 M", percentage: "+8%", trend: "up" },
    followers: { value: "12.5 K", percentage: "+2%", trend: "up" },
    videoViews: { value: "8,9 M", percentage: "-1.5%", trend: "down" },
    content: [],
    audience: [
      { label: "25-34", percentage: "41.5%" },
      { label: "18-24", percentage: "23.4%" },
      { label: "35-44", percentage: "21.9%" },
      { label: "45+", percentage: "13.2%" }
    ],
    traffic: [
      { label: "Seguidores", percentage: "90.0%" },
      { label: "Exploración", percentage: "5.0%" },
      { label: "Búsqueda", percentage: "3.0%" },
      { label: "Otros", percentage: "2.0%" }
    ]
};

// --- COMPONENTES AUXILIARES ---
const ReelsStrip = () => (
    <div className="bg-white py-4 mt-2 mb-2 border-t border-b border-gray-200 md:rounded-xl md:border md:shadow-sm">
        <div className="flex items-center space-x-2 px-4 mb-3">
             <div className="bg-[#E7F3FF] p-2 rounded-full">
                 <svg className="w-5 h-5 text-[#0866ff]" fill="currentColor" viewBox="0 0 24 24"><path d="M16 16c0 1.1-.9 2-2 2h-4c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2v8zm-1.5-6h-3v5h3v-5zM18 4H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 17V7h2v10H4zm14 0H8V7h10v10zm2 0h2V7h-2v10z"/></svg>
             </div>
             <span className="font-bold text-[#050505]">Reels y videos cortos</span>
        </div>
        <div className="flex overflow-x-auto gap-3 px-4 no-scrollbar snap-x snap-mandatory">
            {[1,2,3,4,5].map(i => (
                <div key={i} className="min-w-[130px] w-[130px] h-[220px] rounded-xl overflow-hidden relative cursor-pointer snap-start shrink-0">
                    <img src={`https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?q=80&w=300&auto=format&fit=crop&sig=${i+10}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60"></div>
                    <div className="absolute bottom-2 left-2 text-white text-sm font-bold truncate pr-2">
                        Paco Reel {i}
                    </div>
                    <div className="absolute bottom-6 left-2 flex items-center text-white text-xs">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        {1.2 + i} M
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const MenuMobileView = ({ profile, onLogout, onNavigate }: { profile: ProfileData, onLogout: () => void, onNavigate: (v: GlobalView) => void }) => (
    <div className="pt-2 pb-20 px-4 bg-[#F0F2F5] min-h-screen">
        <div className="flex justify-between items-center mb-4">
             <h2 className="text-2xl font-bold text-[#050505]">Menú</h2>
             <button className="bg-gray-200 p-2 rounded-full"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"/></svg></button>
        </div>
        <div onClick={() => onNavigate('profile')} className="bg-white rounded-lg shadow-sm p-3 flex items-center space-x-3 mb-4 cursor-pointer">
            <img src={profile.profilePic} className="w-10 h-10 rounded-full object-cover" />
            <div className="flex-1">
                <p className="font-semibold text-[#050505]">{profile.name}</p>
                <p className="text-sm text-gray-500">Ver tu perfil</p>
            </div>
        </div>
        <button onClick={onLogout} className="w-full bg-gray-200 text-[#050505] font-semibold py-2.5 rounded-lg mb-4 hover:bg-gray-300 transition">Cerrar sesión</button>
    </div>
);

type AuthState = 'loading' | 'guest' | 'owner' | 'login_screen';

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [showInitialRedirect, setShowInitialRedirect] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  // Data States
  const [profile, setProfile] = useState<ProfileData>(INITIAL_PROFILE);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [stories, setStories] = useState<Story[]>(INITIAL_STORIES);
  const [stats, setStats] = useState<StatsData>(INITIAL_STATS);
  
  // UI States
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('posts'); 
  const [globalView, setGlobalView] = useState<GlobalView>('home');
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [viewingStory, setViewingStory] = useState<Story | null>(null);
  
  // STORY CREATOR STATES (Nuevo Modal de Creación)
  const [isStoryCreatorOpen, setIsStoryCreatorOpen] = useState(false);
  const [newStoryFile, setNewStoryFile] = useState<string | null>(null);
  const [newStoryType, setNewStoryType] = useState<'image' | 'video'>('image');
  const [newStoryLink, setNewStoryLink] = useState('');

  // 1. CARGA INICIAL E INTEGRACIÓN FIREBASE
  useEffect(() => {
    const loadData = async () => {
      // 1.1 Verificar Firebase
      const savedProfile = await getData('profile');
      
      // LÓGICA DE ACTUALIZACIÓN FORZADA PARA PACO SHOW
      // Si no hay datos, O si los datos guardados no son de Paco Show (ej. son de Doris), sobrescribir.
      const shouldOverwrite = !savedProfile || (savedProfile.username !== INITIAL_PROFILE.username);

      if (!shouldOverwrite) {
        // Cargar datos existentes si coinciden con el usuario deseado
        setProfile(savedProfile);
        const savedPosts = await getData('posts');
        if (savedPosts) setPosts(savedPosts);
        
        const savedStories = await getData('stories');
        if (savedStories) setStories(savedStories);
        
        const savedStats = await getData('stats');
        if (savedStats) setStats(savedStats);

      } else {
        // Sembrar (o sobrescribir) datos de Paco Show
        console.log("Sembrando perfil de Paco Show...");
        await saveData('profile', INITIAL_PROFILE);
        await saveData('posts', INITIAL_POSTS);
        await saveData('stories', INITIAL_STORIES);
        await saveData('stats', INITIAL_STATS);

        // Usar los datos iniciales
        setProfile(INITIAL_PROFILE);
        setPosts(INITIAL_POSTS);
        setStories(INITIAL_STORIES);
        setStats(INITIAL_STATS);
      }
      
      setIsDataLoaded(true); // Bandera para permitir guardado posterior

      // 1.2 Auth Logic
      const params = new URLSearchParams(window.location.search);
      const forceAdmin = params.get('admin') === 'true';
      const hasAuth = localStorage.getItem('fb_clone_auth');
      
      if (forceAdmin) {
           setAuthState('owner');
           localStorage.setItem('fb_clone_auth', 'true');
      } else {
           setAuthState(hasAuth === 'true' ? 'owner' : 'guest');
      }

      // 1.3 Splash screen timer
      setTimeout(() => setShowInitialRedirect(false), 2000); 
    };
    loadData();
  }, []);

  // 2. PERSISTENCIA EN FIREBASE (Se activa cuando los datos cambian, solo si ya cargó)
  useEffect(() => { if(isDataLoaded) saveData('profile', profile); }, [profile, isDataLoaded]);
  useEffect(() => { if(isDataLoaded) saveData('posts', posts); }, [posts, isDataLoaded]);
  useEffect(() => { if(isDataLoaded) saveData('stories', stories); }, [stories, isDataLoaded]);
  useEffect(() => { if(isDataLoaded) saveData('stats', stats); }, [stats, isDataLoaded]);

  // Handlers
  const handleLogout = () => { localStorage.removeItem('fb_clone_auth'); setAuthState('guest'); window.location.reload(); };
  const handleLoginSuccess = () => { setAuthState('owner'); };
  const requestLogin = () => { setAuthState('login_screen'); };
  const isOwner = authState === 'owner';

  const updateProfile = (newData: Partial<ProfileData>) => {
    if (!isOwner) return;
    setProfile(prev => ({ ...prev, ...newData }));
  };
  
  const handleAddPost = (content: string, media?: any) => {
    if (!isOwner) return;
    const newPost: Post = {
      id: Date.now().toString(),
      author: profile.name,
      avatar: profile.profilePic,
      content: content,
      timestamp: "Justo ahora",
      likes: 0, comments: 0, userReaction: null,
      image: media?.type === 'image' ? media.url : undefined,
      video: media?.type === 'video' ? media.url : undefined,
      actionLink: media?.link,
      commentsList: []
    };
    setPosts([newPost, ...posts]);
  };

  const handleSelectStoryFile = (file: File) => {
    if (!isOwner) return;
    const reader = new FileReader();
    reader.onloadend = () => {
        setNewStoryFile(reader.result as string);
        setNewStoryType(file.type.startsWith('video/') ? 'video' : 'image');
        setNewStoryLink('');
        setIsStoryCreatorOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handlePublishStory = () => {
      if (!newStoryFile) return;
      const newStory: Story = {
          id: `story_new_${Date.now()}`,
          userAvatar: profile.profilePic,
          userName: profile.name,
          imageUrl: newStoryFile,
          mediaType: newStoryType,
          timestamp: Date.now(),
          privacy: 'public',
          link: newStoryLink.trim() || undefined
      };
      setStories(prev => [...prev, newStory]);
      setIsStoryCreatorOpen(false);
      setNewStoryFile(null);
  };

  const handleToggleOwnerMode = () => {
    setAuthState(current => current === 'owner' ? 'guest' : 'owner');
  };

  const myActiveStory = stories.find(s => s.userName === profile.name) || null;

  // Render Splash (Estilo Meta Original)
  if (showInitialRedirect) {
      return (
        <div className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center animate-in fade-in">
             <div className="w-20 h-20 mb-32">
                 <svg className="w-full h-full text-[#0866ff]" viewBox="0 0 36 36" fill="currentColor"><path d="M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471l.026-.005v-13.03H10.53v-4.436h3.148v-2.956c0-4.224 2.146-6.319 6.27-6.319 1.767 0 3.321.146 3.321.146v3.708h-2.147c-1.848 0-2.428.948-2.428 2.228v3.193h4.743l-.626 4.436h-4.117v13.434z"></path></svg>
            </div>
            <div className="absolute bottom-10 flex flex-col items-center opacity-80">
                <span className="text-gray-500 text-xs mb-1">from</span>
                <div className="flex items-center space-x-1.5 font-bold text-[#0866ff] tracking-tight text-lg">
                    <svg className="w-6 h-4" viewBox="0 0 550 300" fill="currentColor"><path d="M375.2,192.4c-7.8-13.9-20.9-46.6-20.9-46.6c-20.9-42.9-46.8-59.5-79.3-59.5c-30.8,0-58.7,14-77.9,50.1l-2,3.8c-11.8,22.1-23.7,44.7-36.4,66.8c-12.8,22.3-27.4,36.5-47.5,36.5c-18.7,0-30.3-12.8-30.3-33.8V95.7H41.3v116.7c0,35.2,23.3,64.4,62.8,64.4c32.7,0,52.2-16.7,68.8-45.7l2.1-3.7c12.2-21.3,23.8-43.2,36.1-64.7c11.9-20.9,23.3-34.6,40.1-34.6c15.1,0,25.2,11.2,32.3,23.8c7.8,13.9,20.9,46.6,20.9,46.6c20.9,42.9,46.8,59.5,79.3,59.5c30.8,0,58.7-14,77.9-50.1l2-3.8c11.8-22.1,23.7-44.7,36.4-66.8c12.8-22.3,27.4-36.5,47.5-36.5c18.7,0,30.3,12.8,30.3,33.8v114h39.6V93.1c0-35.2-23.3-64.4-62.8-64.4c-32.7,0-52.2,16.7-68.8,45.7l-2.1,3.7c-12.2,21.3-23.8,43.2-36.1,64.7c-11.9,20.9-23.3,34.6-40.1,34.6C432,177.3,421.9,166.1,414.8,153.5L375.2,192.4z"/></svg>
                    <span>Meta</span>
                </div>
            </div>
        </div>
      );
  }

  if (authState === 'login_screen') return <Login onLogin={handleLoginSuccess} onGuestAccess={() => setAuthState('guest')} />;

  return (
    <div className="min-h-screen bg-[#F0F2F5] pb-10 font-sans">
      <Header 
        profile={profile} 
        activeView={globalView} 
        onNavigate={(v) => {
            setGlobalView(v);
            if (v === 'profile') setActiveTab('posts');
        }}
        onLogout={handleLogout}
        isOwner={isOwner}
        onRequestLogin={requestLogin}
        onOpenStats={() => setIsStatsOpen(true)} 
      />
      
      {/* VISTA PERFIL */}
      {globalView === 'profile' && (
        <main className="max-w-[1250px] mx-auto pt-0 md:pr-[300px] mb-16 md:mb-0">
            <ProfileHeader 
                profile={profile} 
                onUpdate={updateProfile}
                onUpdateImage={(t,u) => setProfile(p => ({...p, [t==='cover'?'coverPhoto':'profilePic']: u}))} 
                onOpenChat={() => setIsChatOpen(true)}
                onStorySelect={handleSelectStoryFile} 
                hasStories={stories.length > 0}
                myStory={myActiveStory}
                onViewStory={setViewingStory}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isOwner={isOwner}
                onToggleOwnerMode={handleToggleOwnerMode}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4 px-0 md:px-4">
                <div className="lg:col-span-5 xl:col-span-5 space-y-4 px-2 md:px-0 order-2 lg:order-1">
                    <Sidebar profile={profile} onUpdate={updateProfile} setActiveTab={setActiveTab} isOwner={isOwner} />
                </div>
                <div className="lg:col-span-7 xl:col-span-7 space-y-4 px-2 md:px-0 order-1 lg:order-2">
                    <Feed 
                        posts={posts} onAddPost={handleAddPost} onUpdatePost={() => {}} onReaction={() => {}} onDeletePost={() => {}} onComment={() => {}} onImageClick={setViewingImage}
                        profilePic={profile.profilePic} isOwner={isOwner}
                    />
                </div>
            </div>
        </main>
      )}

      {/* VISTA HOME */}
      {globalView === 'home' && (
          <main className="max-w-[700px] mx-auto pt-0 md:pt-4 px-0 md:px-4 mb-16 md:mb-0">
               <div className="flex flex-col">
                   <div className="px-2 md:px-0 pt-2 bg-white md:bg-transparent pb-2 md:pb-0">
                       <Feed 
                            posts={[]} onAddPost={handleAddPost} onUpdatePost={() => {}} onReaction={() => {}} onDeletePost={() => {}} onComment={() => {}} onImageClick={() => {}}
                            profilePic={profile.profilePic} isOwner={isOwner}
                        />
                   </div>
                   <StoriesTray 
                        stories={stories} profile={profile} onStorySelect={handleSelectStoryFile} onUpdateStoryPrivacy={() => {}} isOwner={isOwner}
                        viewingStory={viewingStory} onCloseStory={() => setViewingStory(null)} onViewStory={setViewingStory}
                    />
                    <ReelsStrip />
                    <div className="px-2 md:px-0 mt-2">
                        <Feed 
                            posts={posts} onAddPost={handleAddPost} onUpdatePost={() => {}} onReaction={() => {}} onDeletePost={() => {}} onComment={() => {}} onImageClick={setViewingImage}
                            profilePic={profile.profilePic} isOwner={isOwner} hideInput={true}
                        />
                    </div>
               </div>
          </main>
      )}

      {/* VISTAS EXTRAS */}
      {globalView === 'menu' && <MenuMobileView profile={profile} onLogout={handleLogout} onNavigate={setGlobalView} />}
      <BottomNav activeView={globalView} onNavigate={setGlobalView} />

      {/* MODALS */}
      {viewingImage && <div className="fixed inset-0 z-[2000] bg-black" onClick={() => setViewingImage(null)}><img src={viewingImage} className="w-full h-full object-contain" /></div>}
      {isStatsOpen && <StatsModal stats={stats} onUpdateStats={setStats} onClose={() => setIsStatsOpen(false)} />}
      
      {/* NUEVO MODAL: CREADOR DE HISTORIA */}
      {isStoryCreatorOpen && newStoryFile && (
          <div className="fixed inset-0 z-[3000] bg-black flex flex-col animate-in fade-in">
              <div className="flex justify-between items-center p-4 text-white">
                  <button onClick={() => setIsStoryCreatorOpen(false)} className="text-white text-lg font-semibold">Cancelar</button>
                  <span className="font-bold">Crear historia</span>
                  <div className="w-16"></div> 
              </div>
              <div className="flex-1 relative flex items-center justify-center bg-[#222]">
                  {newStoryType === 'video' ? (
                      <video src={newStoryFile} className="max-h-full max-w-full" controls />
                  ) : (
                      <img src={newStoryFile} className="max-h-full max-w-full object-contain" />
                  )}
                  {/* Input de Enlace Flotante */}
                  <div className="absolute bottom-10 w-full px-8">
                       <div className="bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/20">
                           <label className="text-white text-xs font-semibold uppercase mb-1 block">Añadir enlace "Ver más"</label>
                           <input 
                              type="text" 
                              value={newStoryLink}
                              onChange={(e) => setNewStoryLink(e.target.value)}
                              placeholder="Ej: https://youtube.com..." 
                              className="w-full bg-transparent border-b border-white/50 text-white placeholder-gray-400 outline-none pb-1"
                           />
                       </div>
                  </div>
              </div>
              <div className="p-4 bg-black flex justify-end">
                  <button onClick={handlePublishStory} className="bg-[#0866ff] text-white font-bold py-3 px-8 rounded-lg w-full md:w-auto">
                      Compartir en historia
                  </button>
              </div>
          </div>
      )}
    </div>
  );
}
