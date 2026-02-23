import { useState, useMemo } from 'react';
import { 
  ShieldAlert, ShieldCheck, Activity, HardHat, 
  AlertTriangle, CheckCircle2,
  Search, Calendar, Clock, MapPin, User, Edit3, Trash2, X
} from 'lucide-react';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

type HseTab = 'incidents' | 'qualite' | 'epi';

interface Incident {
  id: string;
  type: 'Accident avec arrêt' | 'Accident sans arrêt' | 'Presque accident' | 'Incendie' | 'Environnement';
  gravite: 'Faible' | 'Moyenne' | 'Grave' | 'Critique';
  date: string;
  heure: string;
  lieu: string;
  description: string;
  victime?: string;
  actionsCorrectives: string;
  statut: 'Ouvert' | 'En cours' | 'Clôturé';
}

interface NonConformite {
  id: string;
  domaine: 'Gros Œuvre' | 'Second Œuvre' | 'Matériaux' | 'Plans';
  dateDetection: string;
  description: string;
  detectePar: string;
  actionRequise: string;
  delaiResolution: string;
  statut: 'Ouverte' | 'En cours' | 'Levée';
}

interface EpiItem {
  id: string;
  article: string;
  categorie: 'Casque' | 'Gilet' | 'Chaussures' | 'Gants' | 'Lunettes' | 'Harnais';
  stockActuel: number;
  stockMini: number;
  derniereDistribution: string;
}

const mockIncidents: Incident[] = [
  { id: 'INC-2024-001', type: 'Accident sans arrêt', gravite: 'Faible', date: '2024-03-15', heure: '10:30', lieu: 'Bloc A - RDC', description: 'Coupure superficielle au doigt lors de la manipulation de ferraillage.', victime: 'Hassan Benali', actionsCorrectives: 'Rappel port des gants obligatoires. Soins sur place.', statut: 'Clôturé' },
  { id: 'INC-2024-002', type: 'Presque accident', gravite: 'Moyenne', date: '2024-03-20', heure: '14:15', lieu: 'Zone Grue', description: 'Chute de matériel depuis la grue, à proximité d\'un ouvrier.', actionsCorrectives: 'Balisage de la zone de survol. Vérification des élingues.', statut: 'En cours' },
];

const mockNc: NonConformite[] = [
  { id: 'NC-2024-001', domaine: 'Gros Œuvre', dateDetection: '2024-03-10', description: 'Défaut de planéité sur voile BA axe B-C (écart > 2cm).', detectePar: 'Bureau de Contrôle', actionRequise: 'Ragréage au mortier résine avant réception.', delaiResolution: '2024-03-25', statut: 'En cours' },
  { id: 'NC-2024-002', domaine: 'Matériaux', dateDetection: '2024-03-18', description: 'Lot d\'acier HA12 non conforme aux essais de traction.', detectePar: 'Laboratoire LPEE', actionRequise: 'Rejet du lot, retour fournisseur et remplacement.', delaiResolution: '2024-03-22', statut: 'Ouverte' },
];

const mockEpi: EpiItem[] = [
  { id: 'EPI-001', article: 'Casques de chantier Blancs', categorie: 'Casque', stockActuel: 45, stockMini: 20, derniereDistribution: '2024-03-01' },
  { id: 'EPI-002', article: 'Gilets haute visibilité', categorie: 'Gilet', stockActuel: 12, stockMini: 30, derniereDistribution: '2024-03-15' },
  { id: 'EPI-003', article: 'Chaussures de sécurité S3', categorie: 'Chaussures', stockActuel: 25, stockMini: 15, derniereDistribution: '2024-02-28' },
  { id: 'EPI-004', article: 'Harnais antichute', categorie: 'Harnais', stockActuel: 8, stockMini: 5, derniereDistribution: '2024-01-10' },
];

export default function HseModule() {
  const [activeTab, setActiveTab] = useState<HseTab>('incidents');
  const [incidents] = useState<Incident[]>(mockIncidents);
  const [ncs] = useState<NonConformite[]>(mockNc);
  const [epis] = useState<EpiItem[]>(mockEpi);

  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'incident' | 'nc'>('incident');

  // Stats
  const joursSansAccidentAvecArret = 145; // Simulé
  const ncOuvertes = ncs.filter(n => n.statut !== 'Levée').length;
  const episEnAlerte = epis.filter(e => e.stockActuel <= e.stockMini).length;

  const filteredIncidents = useMemo(() => {
    return incidents.filter(i => 
      i.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
      i.lieu.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [incidents, searchTerm]);

  const filteredNcs = useMemo(() => {
    return ncs.filter(n => 
      n.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
      n.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [ncs, searchTerm]);

  const getGraviteBadge = (gravite: Incident['gravite']) => {
    switch(gravite) {
      case 'Critique': return 'bg-red-100 text-red-800 border-red-200';
      case 'Grave': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Moyenne': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Faible': return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'Clôturé': 
      case 'Levée':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'En cours': 
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Ouvert':
      case 'Ouverte':
        return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Qualité, Sécurité, Environnement (HSE)</h2>
          <p className="text-sm text-gray-500 mt-1">Suivi des incidents, non-conformités et équipements de protection</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setModalType('nc'); setShowModal(true); }}
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            <Activity size={16} className="text-blue-500" />
            Déclarer NC
          </button>
          <button
            onClick={() => { setModalType('incident'); setShowModal(true); }}
            className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-red-200 text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            <ShieldAlert size={16} />
            Signaler Incident
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck size={18} className="text-green-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Objectif Zéro Accident</p>
          </div>
          <p className="text-3xl font-black text-green-600">{joursSansAccidentAvecArret}</p>
          <p className="text-xs text-gray-400 mt-1">Jours sans accident avec arrêt</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={18} className="text-red-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Non-conformités actives</p>
          </div>
          <p className="text-3xl font-black text-red-600">{ncOuvertes}</p>
          <p className="text-xs text-gray-400 mt-1">À lever d'urgence</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <HardHat size={18} className="text-amber-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock EPI (Alerte)</p>
          </div>
          <p className="text-3xl font-black text-amber-600">{episEnAlerte}</p>
          <p className="text-xs text-gray-400 mt-1">Articles en dessous du seuil mini</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            {[
              { id: 'incidents', label: 'Incidents & Accidents', icon: <ShieldAlert size={14}/> },
              { id: 'qualite', label: 'Qualité (NC)', icon: <Activity size={14}/> },
              { id: 'epi', label: 'Gestion EPI', icon: <HardHat size={14}/> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as HseTab)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
                  activeTab === tab.id ? 'bg-white text-violet-600 shadow-sm' : 'text-gray-500'
                )}
              >
                {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'incidents' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredIncidents.map((incident) => (
            <div key={incident.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="p-5 border-b border-gray-50 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg", incident.gravite === 'Faible' ? 'bg-green-50 text-green-600' : incident.gravite === 'Moyenne' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600')}>
                    <ShieldAlert size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">{incident.id}</h3>
                    <p className="text-xs text-gray-500">{incident.type}</p>
                  </div>
                </div>
                <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full border', getGraviteBadge(incident.gravite))}>
                  {incident.gravite}
                </span>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-4 text-xs text-gray-600">
                  <span className="flex items-center gap-1"><Calendar size={12}/> {formatDate(incident.date)} à {incident.heure}</span>
                  <span className="flex items-center gap-1"><MapPin size={12}/> {incident.lieu}</span>
                </div>
                {incident.victime && (
                  <div className="flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-50 p-2 rounded-lg">
                    <User size={12} className="text-gray-400"/> Victime: {incident.victime}
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Description</p>
                  <p className="text-sm text-gray-800">{incident.description}</p>
                </div>
                <div className="pt-2">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Actions Correctives</p>
                  <p className="text-sm text-gray-700 bg-blue-50/50 p-2 rounded-lg border border-blue-100/50">{incident.actionsCorrectives}</p>
                </div>
              </div>
              <div className="px-5 py-3 bg-gray-50 flex items-center justify-between">
                <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full border', getStatusBadge(incident.statut))}>
                  {incident.statut}
                </span>
                <div className="flex gap-2">
                  <button className="text-gray-400 hover:text-blue-600 transition-colors"><Edit3 size={14}/></button>
                  <button className="text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={14}/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'qualite' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Référence</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date & Domaine</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Description</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Action Requise & Délai</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Statut</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredNcs.map((nc) => (
                <tr key={nc.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono font-semibold text-blue-600">{nc.id}</td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{formatDate(nc.dateDetection)}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{nc.domaine}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-800">{nc.description}</p>
                    <p className="text-[10px] text-gray-400 mt-1">Détecté par: {nc.detectePar}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-800">{nc.actionRequise}</p>
                    <p className={cn("text-[10px] font-medium mt-1 flex items-center gap-1", 
                      new Date(nc.delaiResolution) < new Date() && nc.statut !== 'Levée' ? 'text-red-500' : 'text-gray-500'
                    )}>
                      <Clock size={10} /> Échéance: {formatDate(nc.delaiResolution)}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full border', getStatusBadge(nc.statut))}>
                      {nc.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-blue-600 hover:text-blue-800 font-medium text-xs hover:underline">Lever la NC</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'epi' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Article</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Catégorie</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Stock Actuel</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Stock Sécurité</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Dernière Dist.</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {epis.map((epi) => {
                const isLow = epi.stockActuel <= epi.stockMini;
                return (
                  <tr key={epi.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{epi.article}</td>
                    <td className="px-6 py-4 text-gray-600">{epi.categorie}</td>
                    <td className={cn("px-6 py-4 text-right font-bold", isLow ? 'text-red-600' : 'text-gray-900')}>{epi.stockActuel}</td>
                    <td className="px-6 py-4 text-right text-gray-500">{epi.stockMini}</td>
                    <td className="px-6 py-4 text-center text-gray-600">{formatDate(epi.derniereDistribution)}</td>
                    <td className="px-6 py-4 text-center">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                          <AlertTriangle size={10} /> Rupture proche
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                          <CheckCircle2 size={10} /> Stock OK
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Déclaration (Simplifiée) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">
                {modalType === 'incident' ? 'Signaler un Incident' : 'Déclarer une Non-Conformité'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 text-center">
              <ShieldAlert className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Le formulaire complet de saisie HSE sera ajouté ici.</p>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
