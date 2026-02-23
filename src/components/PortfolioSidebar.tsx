import { LayoutDashboard, FileBarChart, FolderOpen, Contact, ClipboardList, TrendingUp, DollarSign, Users, Truck, Package, Wrench, Building2, Settings, Receipt, ShieldAlert, ShoppingCart } from 'lucide-react';
import { cn } from '../utils/cn';
import type { User } from '../utils/permissions';

// Updated to match App.tsx TabId, loosely typed to avoid circular deps or sync issues
type TabId = string;

interface PortfolioSidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const menuItems: { id: TabId; label: string; icon: React.ReactNode; group?: string }[] = [
  { id: 'dashboard', label: 'Portefeuille Marchés', icon: <LayoutDashboard size={20} />, group: 'pilotage' },
  { id: 'ao', label: "Appels d'Offres", icon: <ClipboardList size={20} />, group: 'pilotage' },
  { id: 'rapports', label: 'Rapports', icon: <FileBarChart size={20} />, group: 'pilotage' },
  { id: 'crm', label: 'Carnet & Agenda', icon: <Contact size={20} />, group: 'pilotage' },

  { id: 'suivi', label: 'Suivi Financier', icon: <TrendingUp size={20} />, group: 'entreprise' },
  { id: 'depenses', label: 'Dépenses (Factures)', icon: <DollarSign size={20} />, group: 'entreprise' },
  { id: 'achats', label: 'Achats & Commandes', icon: <ShoppingCart size={20} />, group: 'entreprise' },
  { id: 'decomptes', label: 'Décomptes', icon: <Receipt size={20} />, group: 'entreprise' },
  { id: 'rh', label: 'Ressources Humaines', icon: <Users size={20} />, group: 'entreprise' },
  { id: 'parc', label: 'Parc Auto', icon: <Truck size={20} />, group: 'entreprise' },
  { id: 'materiaux', label: 'Matériaux', icon: <Package size={20} />, group: 'entreprise' },
  { id: 'equipements', label: 'Engins & Matériel', icon: <Wrench size={20} />, group: 'entreprise' },
  { id: 'hse', label: 'Qualité & Sécurité', icon: <ShieldAlert size={20} />, group: 'entreprise' },
  { id: 'entreprises', label: 'Sous-traitants', icon: <Building2 size={20} />, group: 'entreprise' },

  { id: 'documents', label: 'Documents', icon: <FolderOpen size={20} />, group: 'administratif' },
  { id: 'parametres', label: 'Paramètres', icon: <Settings size={20} />, group: 'administratif' }
];

const groupLabels: Record<string, string> = {
  pilotage: 'Pilotage DG',
  entreprise: 'Vue Entreprise',
  administratif: 'Administratif'
};

export function PortfolioSidebar({ activeTab, setActiveTab, isOpen, onClose, user }: PortfolioSidebarProps) {
  const groups = ['pilotage', 'entreprise', 'administratif'];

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
            <span className="text-gray-500">✕</span>
          </button>
        </div>

        <div className="p-4 pt-2">
          <div className="bg-gradient-to-br from-violet-50 to-blue-50 rounded-2xl p-4 border border-violet-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-xs font-medium text-green-700">Direction Générale</span>
            </div>
            <h3 className="font-semibold text-sm text-gray-900 leading-tight">Vue Globale Entreprise</h3>
            <p className="text-xs text-gray-500 mt-1">Portefeuille Multi-marchés 🇲🇦</p>
            <p className="text-xs text-gray-400 mt-0.5">Utilisateur: {user.name}</p>
          </div>
        </div>

        <nav className="px-3 pb-4">
          {groups.map((group) => {
            const items = menuItems.filter(i => i.group === group);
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
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
