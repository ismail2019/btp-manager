import { LayoutDashboard, FileSpreadsheet, Ruler, Receipt, MapPin, FolderOpen, Settings, HelpCircle, X, FileSignature, ClipboardList, TrendingUp, FileBarChart, ArrowLeft, FileCheck, Shield, Building2, Users, Truck, DollarSign, ListChecks, Package, Wrench, Contact, ShieldAlert, ShoppingCart, BookOpen } from 'lucide-react';
import { cn } from '../utils/cn';
import { getPermission, User } from '../utils/permissions';

// Updated to match App.tsx TabId, loosely typed to avoid circular deps or sync issues
type TabId = string;

interface SidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isOpen: boolean;
  onClose: () => void;
  onBackToPortfolio?: () => void;
  user: User;
}

const menuItems: { id: TabId; label: string; icon: React.ReactNode; badge?: string; group?: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: <LayoutDashboard size={20} />, group: 'pilotage' },
  { id: 'suivi', label: 'Suivi Financier', icon: <TrendingUp size={20} />, group: 'pilotage' },
  { id: 'rapports', label: 'Rapports', icon: <FileBarChart size={20} />, badge: '8', group: 'pilotage' },
  { id: 'crm', label: 'Carnet & Agenda', icon: <Contact size={20} />, group: 'pilotage' },

  { id: 'bpu', label: 'Bordereau Prix', icon: <FileSpreadsheet size={20} />, badge: '30', group: 'technique' },
  { id: 'metre', label: 'Métré', icon: <Ruler size={20} />, badge: '4', group: 'technique' },
  { id: 'attachements', label: 'Attachements', icon: <FileCheck size={20} />, badge: '2', group: 'technique' },
  { id: 'etat-quantites', label: 'État Quantités Marché', icon: <ListChecks size={20} />, group: 'technique' },
  { id: 'etat', label: 'État des lieux', icon: <MapPin size={20} />, group: 'technique' },
  { id: 'journal', label: 'Journal de Chantier', icon: <BookOpen size={20} />, group: 'technique' },

  { id: 'decomptes', label: 'Décomptes', icon: <Receipt size={20} />, badge: '4', group: 'financier' },
  { id: 'depenses', label: 'Dépenses (Factures)', icon: <DollarSign size={20} />, group: 'financier' },
  { id: 'achats', label: 'Achats & Commandes', icon: <ShoppingCart size={20} />, group: 'financier' },
  { id: 'cautions', label: 'Cautions', icon: <Shield size={20} />, group: 'financier' },
  { id: 'ordres', label: 'Ordres de Service', icon: <ClipboardList size={20} />, badge: '4', group: 'financier' },
  { id: 'avenants', label: 'Avenants', icon: <FileSignature size={20} />, badge: '2', group: 'financier' },

  { id: 'rh', label: 'Ressources Humaines', icon: <Users size={20} />, group: 'ressources' },
  { id: 'parc', label: 'Parc Auto', icon: <Truck size={20} />, group: 'ressources' },
  { id: 'materiaux', label: 'Matériaux', icon: <Package size={20} />, group: 'ressources' },
  { id: 'equipements', label: 'Engins & Matériel', icon: <Wrench size={20} />, group: 'ressources' },
  { id: 'hse', label: 'Qualité & Sécurité', icon: <ShieldAlert size={20} />, group: 'ressources' },

  { id: 'documents', label: 'Documents', icon: <FolderOpen size={20} />, badge: '12', group: 'administratif' },
  { id: 'entreprises', label: 'Sous-traitants', icon: <Building2 size={20} />, group: 'administratif' },
];

const groupLabels: Record<string, string> = {
  pilotage: 'Pilotage',
  technique: 'Technique',
  financier: 'Financier',
  ressources: 'Ressources',
  administratif: 'Administratif',
};

export function Sidebar({ activeTab, setActiveTab, isOpen, onClose, onBackToPortfolio, user }: SidebarProps) {
  const groups = ['pilotage', 'technique', 'financier', 'ressources', 'administratif'];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed lg:sticky top-0 lg:top-16 left-0 h-full lg:h-[calc(100vh-4rem)] w-72 bg-white border-r border-gray-100 z-50 lg:z-30 transform transition-transform duration-300 ease-in-out overflow-y-auto shadow-xl lg:shadow-none pb-20',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-100">
          <span className="font-semibold text-gray-900">Menu</span>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Back to Portfolio Button */}
        {onBackToPortfolio && (
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <button 
              onClick={onBackToPortfolio}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg transform active:scale-95"
            >
              <ArrowLeft size={18} />
              <span>Retour Portefeuille</span>
            </button>
          </div>
        )}

        {/* Project Card */}
        <div className="p-4 pt-2">
          <div className="bg-gradient-to-br from-violet-50 to-blue-50 rounded-2xl p-4 border border-violet-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-xs font-medium text-green-700">Marché actif</span>
            </div>
            <h3 className="font-semibold text-sm text-gray-900 leading-tight">Résidence Al Andalous</h3>
            <p className="text-xs text-gray-500 mt-1">Al Omrane Casablanca</p>
            <p className="text-xs text-gray-400 mt-0.5">Casablanca, Hay Hassani 🇲🇦</p>
            <div className="mt-3 pt-3 border-t border-violet-100">
              <p className="text-[10px] text-gray-400 font-medium">N° Marché</p>
              <p className="text-xs font-mono text-violet-600 font-semibold">MC/2024/AO-012/GC</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 pb-4">
          {groups.map((group) => {
            const items = menuItems.filter(i => 
              i.group === group && 
              getPermission(user.role, i.id as any) !== 'none'
            );
            
            if (items.length === 0) return null;

            return (
              <div key={group} className="mb-3">
                <p className="px-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {groupLabels[group]}
                </p>
                <div className="space-y-1">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        onClose();
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                        activeTab === item.id
                          ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-200'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      )}
                    >
                      <span className={cn(activeTab === item.id ? 'text-white' : 'text-gray-400')}>
                        {item.icon}
                      </span>
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && (
                        <span
                          className={cn(
                            'text-[10px] font-bold px-2 py-0.5 rounded-full',
                            activeTab === item.id
                              ? 'bg-white/20 text-white'
                              : 'bg-gray-100 text-gray-500'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 mt-auto border-t border-gray-100 pt-4 pb-6">
          <p className="px-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Système</p>
          {getPermission(user.role, 'parametres') !== 'none' && (
            <button
              onClick={() => { setActiveTab('parametres'); onClose(); }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                activeTab === 'parametres'
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-200'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              )}
            >
              <Settings size={18} className={activeTab === 'parametres' ? 'text-white' : 'text-gray-400'} />
              <span>Paramètres</span>
            </button>
          )}
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors">
            <HelpCircle size={18} className="text-gray-400" />
            <span>Aide & Support</span>
          </button>
        </div>
      </aside>
    </>
  );
}
