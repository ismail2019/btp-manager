import { useState, useRef, useEffect } from 'react';
import { Building2, Bell, User, Menu, X, Globe, Search, AlertTriangle, Clock, FileText, Receipt, FileSignature, ChevronRight, LogOut, Settings, Briefcase, Calendar, StickyNote } from 'lucide-react';
import { cn } from '../utils/cn';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  user: {
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
  onSignOut: () => Promise<void>;
  onNavigate: (target: 'profile' | 'projects' | 'settings') => void;
}

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'info' | 'danger';
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon: React.ReactNode;
}

const notifications: Notification[] = [
  { id: 'N001', type: 'success', title: 'Décompte DC-02 payé', message: 'Le décompte N°2 de 10.22 M DH a été encaissé', time: 'Il y a 2h', read: false, icon: <Receipt size={16} /> },
  { id: 'N002', type: 'warning', title: 'Retard d\'avancement détecté', message: 'Écart de 15% entre le temps écoulé et l\'avancement physique', time: 'Il y a 5h', read: false, icon: <AlertTriangle size={16} /> },
  { id: 'N003', type: 'info', title: 'Nouveau document uploadé', message: 'Plan BA Étage 3 — v2 ajouté par Atlas Ingénierie', time: 'Hier', read: false, icon: <FileText size={16} /> },
  { id: 'N004', type: 'info', title: 'Avenant N°2 validé', message: 'Avenant de 1.2 M DH approuvé par le maître d\'ouvrage', time: 'Il y a 2j', read: true, icon: <FileSignature size={16} /> },
  { id: 'N005', type: 'success', title: 'Rapport mensuel généré', message: 'Rapport Novembre 2024 disponible au téléchargement', time: 'Il y a 3j', read: true, icon: <FileText size={16} /> },
  { id: 'N006', type: 'danger', title: 'Décompte DC-04 en retard', message: 'Le brouillon du décompte Décembre doit être soumis', time: 'Il y a 5j', read: true, icon: <Clock size={16} /> },
  { id: 'N007', type: 'info', title: 'Nouveau rendez-vous programmé', message: 'Réunion MOA prévue le 26/03 à 10:00', time: 'Aujourd\'hui', read: false, icon: <Calendar size={16} /> },
  { id: 'N008', type: 'warning', title: 'Note interne prioritaire', message: 'Correction article 03.02 demandée avant validation', time: 'Aujourd\'hui', read: false, icon: <StickyNote size={16} /> },
];

const searchResults = [
  { type: 'BPU', code: '03.01', label: 'Béton armé pour poteaux B25/B30', module: 'bpu' },
  { type: 'BPU', code: '03.02', label: 'Béton armé pour poutres B25', module: 'bpu' },
  { type: 'Décompte', code: 'DC-03', label: 'Décompte Septembre 2024 — Validé', module: 'decomptes' },
  { type: 'Document', code: 'DOC', label: 'Plan béton armé RDC — BA.01', module: 'documents' },
  { type: 'Métré', code: 'P3', label: 'Structure Bâtiment A — RDC', module: 'metre' },
];

export function Header({ sidebarOpen, setSidebarOpen, user, onSignOut, onNavigate }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifList, setNotifList] = useState(notifications);
  const [showProfile, setShowProfile] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifList.filter(n => !n.read).length;

  const filteredResults = searchQuery.length > 0
    ? searchResults.filter(r =>
        r.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const markAllRead = () => {
    setNotifList(notifList.map(n => ({ ...n, read: true })));
  };

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowSearch(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getNotifColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-600';
      case 'warning': return 'bg-amber-100 text-amber-600';
      case 'danger': return 'bg-red-100 text-red-600';
      default: return 'bg-blue-100 text-blue-600';
    }
  };

  return (
    <header className="bg-gradient-to-r from-violet-700 via-purple-600 to-blue-600 text-white shadow-lg sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 lg:px-8 h-16">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
              <Building2 size={24} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold tracking-tight">Métré & Suivi BTP</h1>
              <p className="text-xs text-white/70 -mt-0.5">Gestion de Marchés — Maroc 🇲🇦</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="hidden md:flex items-center relative flex-1 max-w-lg mx-8" ref={searchRef}>
          <div className="relative w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <input
              type="text"
              placeholder="Rechercher un article, décompte, document..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setShowSearch(true); }}
              onFocus={() => setShowSearch(true)}
              className="bg-white/10 backdrop-blur-sm rounded-xl pl-10 pr-4 py-2 w-full text-white placeholder-white/50 outline-none text-sm border border-white/10 focus:border-white/30 focus:bg-white/15 transition-all"
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); setShowSearch(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSearch && filteredResults.length > 0 && (
            <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fade-in text-gray-900">
              <div className="px-4 py-2 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-500">{filteredResults.length} résultat(s)</p>
              </div>
              {filteredResults.map((result, idx) => (
                <button
                  key={idx}
                  onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                  className="w-full text-left px-4 py-3 hover:bg-violet-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-0"
                >
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-600">{result.type}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{result.label}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{result.code}</p>
                  </div>
                  <ChevronRight size={14} className="text-gray-300" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Search */}
          <button
            className="md:hidden p-2 rounded-xl hover:bg-white/10 transition-colors"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search size={20} />
          </button>

          {/* Language */}
          <button className="p-2 rounded-xl hover:bg-white/10 transition-colors hidden sm:flex items-center gap-1.5 text-xs text-white/80">
            <Globe size={16} />
            <span>FR</span>
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
              className="relative p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full border-2 border-purple-600 flex items-center justify-center text-[9px] font-bold">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fade-in text-gray-900">
                <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-blue-50 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                    <p className="text-[10px] text-gray-500">{unreadCount} non lue(s)</p>
                  </div>
                  <button onClick={markAllRead} className="text-[10px] font-semibold text-violet-600 hover:text-violet-700">
                    Tout marquer lu
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifList.map((notif) => (
                    <button
                      key={notif.id}
                      onClick={() => {
                        setNotifList(notifList.map(n => n.id === notif.id ? { ...n, read: true } : n));
                      }}
                      className={cn(
                        'w-full text-left px-4 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors flex items-start gap-3',
                        !notif.read && 'bg-violet-50/30'
                      )}
                    >
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', getNotifColor(notif.type))}>
                        {notif.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={cn('text-xs font-semibold truncate', notif.read ? 'text-gray-700' : 'text-gray-900')}>{notif.title}</p>
                          {!notif.read && <span className="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0" />}
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                          <Clock size={9} /> {notif.time}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50 text-center">
                  <button className="text-xs font-semibold text-violet-600 hover:text-violet-700">
                    Voir toutes les notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
              className="flex items-center gap-2 ml-2 bg-white/10 rounded-xl px-3 py-1.5 backdrop-blur-sm hover:bg-white/15 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <User size={16} className="text-white" />
                )}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium leading-tight truncate max-w-[100px]">{user.name}</p>
                <p className="text-[10px] text-white/60 capitalize truncate max-w-[100px]">{user.role}</p>
              </div>
            </button>

            {showProfile && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fade-in text-gray-900">
                <div className="p-4 bg-gradient-to-r from-violet-50 to-blue-50 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <User size={22} className="text-white" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 text-sm truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      <span className="text-[10px] font-semibold bg-violet-100 text-violet-600 px-2 py-0.5 rounded-full mt-1 inline-block capitalize">{user.role}</span>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <button
                    onClick={() => {
                      onNavigate('profile');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3"
                  >
                    <User size={16} className="text-gray-400" />
                    Mon Profil
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('projects');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3"
                  >
                    <Briefcase size={16} className="text-gray-400" />
                    Mes Projets
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3"
                  >
                    <Settings size={16} className="text-gray-400" />
                    Paramètres
                  </button>
                </div>
                <div className="p-2 border-t border-gray-100">
                  <button 
                    onClick={() => {
                      onSignOut();
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-3 font-medium"
                  >
                    <LogOut size={16} className="text-red-500" />
                    Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {showSearch && (
        <div className="md:hidden px-4 pb-3 animate-fade-in" ref={searchRef}>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="bg-white/10 backdrop-blur-sm rounded-xl pl-10 pr-10 py-2.5 w-full text-white placeholder-white/50 outline-none text-sm border border-white/10 focus:border-white/30"
            />
            <button onClick={() => { setShowSearch(false); setSearchQuery(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50">
              <X size={14} />
            </button>
          </div>
          {filteredResults.length > 0 && (
            <div className="mt-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              {filteredResults.map((result, idx) => (
                <button key={idx} className="w-full text-left px-4 py-2.5 hover:bg-violet-50 transition-colors flex items-center gap-2 border-b border-gray-50 last:border-0">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-100 text-violet-600">{result.type}</span>
                  <span className="text-xs text-gray-900 truncate">{result.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
