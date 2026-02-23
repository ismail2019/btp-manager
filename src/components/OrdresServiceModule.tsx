import { useMemo, useState } from 'react';
import { ClipboardList, Play, Pause, RotateCcw, Edit3, Trash2, Calendar, Clock, AlertTriangle, Plus, ChevronRight, CheckCircle2, FileText, Search, Filter, Bell, Save, X } from 'lucide-react';
import { ordresService, currentProject } from '../data/mockData';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';

type OSStatus = 'brouillon' | 'valide' | 'notifie';

interface OSItem {
  id: string;
  numero: number;
  type: 'demarrage' | 'arret' | 'reprise' | 'modification';
  date: string;
  objet: string;
  delaiImpact: number;
  reference: string;
  signataire: string;
  status: OSStatus;
  pieceJointe?: string;
}

export function OrdresServiceModule() {
  const [osList, setOsList] = useState<OSItem[]>(() => (
    ordresService.map((os) => ({
      ...os,
      reference: `OS-${String(os.numero).padStart(3, '0')}/2024`,
      signataire: 'Maître d’ouvrage',
      status: os.numero === 1 ? 'notifie' : 'valide',
      pieceJointe: 'PDF'
    }))
  ));
  const [selectedOS, setSelectedOS] = useState<string>(osList[0]?.id || '');
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | OSItem['type']>('all');
  const [newOS, setNewOS] = useState({
    type: 'modification' as OSItem['type'],
    date: new Date().toISOString().split('T')[0],
    objet: '',
    delaiImpact: 0,
    signataire: 'Maître d’ouvrage'
  });

  const current = osList.find(o => o.id === selectedOS);

  const filteredOS = useMemo(() => {
    return osList.filter((os) => {
      const matchesType = filterType === 'all' || os.type === filterType;
      const searchText = `${os.reference} ${os.objet}`.toLowerCase();
      const matchesSearch = searchText.includes(search.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [osList, filterType, search]);

  const totalImpactDelai = osList.reduce((s, o) => s + o.delaiImpact, 0);
  const delaiInitial = currentProject.delaiMois;
  const delaiActuel = delaiInitial + Math.ceil(totalImpactDelai / 30);

  const dateFin = new Date(currentProject.endDate);
  const dateFinRevisee = new Date(dateFin.getTime() + totalImpactDelai * 24 * 60 * 60 * 1000);

  const [editingId, setEditingId] = useState<string | null>(null);

  const createOS = () => {
    if (!newOS.objet.trim()) return;
    if (editingId) {
      setOsList((prev) => prev.map((os) => os.id === editingId ? { ...os, ...newOS, delaiImpact: Number(newOS.delaiImpact || 0) } : os));
      setShowModal(false);
      setEditingId(null);
      setNewOS({ type: 'modification', date: new Date().toISOString().split('T')[0], objet: '', delaiImpact: 0, signataire: 'Maître d’ouvrage' });
      return;
    }
    const numero = osList.length + 1;
    const created: OSItem = {
      id: `OS-${Date.now()}`,
      numero,
      type: newOS.type,
      date: newOS.date,
      objet: newOS.objet,
      delaiImpact: Number(newOS.delaiImpact || 0),
      reference: `OS-${String(numero).padStart(3, '0')}/2024`,
      signataire: newOS.signataire,
      status: 'brouillon',
      pieceJointe: 'PDF'
    };
    setOsList((prev) => [created, ...prev]);
    setSelectedOS(created.id);
    setShowModal(false);
    setNewOS({ type: 'modification', date: new Date().toISOString().split('T')[0], objet: '', delaiImpact: 0, signataire: 'Maître d’ouvrage' });
  };

  const openEditOS = (os: OSItem) => {
    setEditingId(os.id);
    setNewOS({
      type: os.type,
      date: os.date,
      objet: os.objet,
      delaiImpact: os.delaiImpact,
      signataire: os.signataire
    });
    setShowModal(true);
  };

  const updateStatus = (id: string, status: OSStatus) => {
    setOsList((prev) => prev.map((os) => (os.id === id ? { ...os, status } : os)));
  };

  const deleteOS = (id: string) => {
    setOsList((prev) => prev.filter((os) => os.id !== id));
    if (selectedOS === id) {
      setSelectedOS(osList.find((os) => os.id !== id)?.id || '');
    }
  };

  const statusBadge = (status: OSStatus) => {
    switch (status) {
      case 'notifie': return 'bg-green-50 text-green-600';
      case 'valide': return 'bg-blue-50 text-blue-600';
      default: return 'bg-amber-50 text-amber-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'demarrage': return <Play size={16} className="text-green-500" />;
      case 'arret': return <Pause size={16} className="text-red-500" />;
      case 'reprise': return <RotateCcw size={16} className="text-blue-500" />;
      case 'modification': return <Edit3 size={16} className="text-amber-500" />;
      default: return <ClipboardList size={16} className="text-gray-500" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'demarrage': return 'Démarrage';
      case 'arret': return 'Arrêt';
      case 'reprise': return 'Reprise';
      case 'modification': return 'Modification';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'demarrage': return 'from-green-500 to-emerald-500';
      case 'arret': return 'from-red-500 to-rose-500';
      case 'reprise': return 'from-blue-500 to-cyan-500';
      case 'modification': return 'from-amber-500 to-orange-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'demarrage': return 'bg-green-50 text-green-600 border-green-200';
      case 'arret': return 'bg-red-50 text-red-600 border-red-200';
      case 'reprise': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'modification': return 'bg-amber-50 text-amber-600 border-amber-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const statusLabel = (status: OSStatus) => {
    switch (status) {
      case 'notifie': return 'Notifié';
      case 'valide': return 'Validé';
      default: return 'Brouillon';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ordres de Service</h2>
          <p className="text-sm text-gray-500 mt-1">Gestion opérationnelle des OS — {currentProject.numeroMarche}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md shadow-violet-200 hover:shadow-lg transition-all text-sm font-semibold"
        >
          <Plus size={18} />
          Nouvel OS
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList size={16} className="text-violet-500" />
            <p className="text-xs font-medium text-gray-500 uppercase">Total OS</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{osList.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={16} className="text-blue-500" />
            <p className="text-xs font-medium text-gray-500 uppercase">Délai Initial</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{delaiInitial} mois</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <p className="text-xs font-medium text-gray-500 uppercase">Impact Délai</p>
          </div>
          <p className="text-3xl font-bold text-amber-600">+{totalImpactDelai} j</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={16} className="text-green-500" />
            <p className="text-xs font-medium text-gray-500 uppercase">Fin révisée</p>
          </div>
          <p className="text-lg font-bold text-green-600">{formatDate(dateFinRevisee.toISOString().split('T')[0])}</p>
          <p className="text-[10px] text-gray-400 mt-1">Délai actuel: {delaiActuel} mois</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un OS, une référence..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'all' | OSItem['type'])}
              className="pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            >
              <option value="all">Tous types</option>
              <option value="demarrage">Démarrage</option>
              <option value="arret">Arrêt</option>
              <option value="reprise">Reprise</option>
              <option value="modification">Modification</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3">
              <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                <ClipboardList size={16} />
                Chronologie
              </h3>
            </div>
            <div className="p-4 space-y-4">
              {filteredOS.map((os, idx) => (
                <button
                  key={os.id}
                  onClick={() => setSelectedOS(os.id)}
                  className={cn(
                    'w-full text-left relative pl-8',
                    selectedOS === os.id && 'bg-violet-50 -mx-4 px-4 pl-12 py-3 rounded-xl'
                  )}
                >
                  {idx < filteredOS.length - 1 && (
                    <div className="absolute left-3 top-8 w-0.5 h-12 bg-gray-200"></div>
                  )}
                  <div className={cn('absolute left-0 top-1 w-6 h-6 rounded-full bg-gradient-to-br flex items-center justify-center shadow-sm', getTypeColor(os.type))}>
                    <span className="text-white scale-75">{getTypeIcon(os.type)}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">OS N° {os.numero}</span>
                      <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full border', getTypeBadge(os.type))}>
                        {getTypeLabel(os.type)}
                      </span>
                      <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', statusBadge(os.status))}>
                        {statusLabel(os.status)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(os.date)} • {os.reference}</p>
                    {os.delaiImpact > 0 && (
                      <p className="text-[10px] text-amber-600 font-medium mt-0.5">+{os.delaiImpact} jours</p>
                    )}
                  </div>
                  <ChevronRight size={14} className="absolute right-0 top-2 text-gray-300" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-2">
          {current ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className={cn('bg-gradient-to-r p-6 text-white', getTypeColor(current.type))}>
                <div className="flex items-center gap-3 mb-3">
                  {getTypeIcon(current.type)}
                  <h3 className="text-xl font-bold">Ordre de Service N° {current.numero}</h3>
                </div>
                <p className="text-white/80 text-sm">{getTypeLabel(current.type)} • {current.reference}</p>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Date</p>
                    <p className="text-lg font-bold text-gray-900">{formatDate(current.date)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Impact Délai</p>
                    <p className={cn('text-lg font-bold', current.delaiImpact > 0 ? 'text-amber-600' : 'text-green-600')}>
                      {current.delaiImpact > 0 ? `+${current.delaiImpact} jours` : 'Aucun impact'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Statut</p>
                    <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', statusBadge(current.status))}>
                      {statusLabel(current.status)}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Objet</p>
                  <div className="bg-violet-50 rounded-xl p-4 border border-violet-100">
                    <p className="text-sm text-gray-800 leading-relaxed">{current.objet}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400">Signataire</p>
                    <p className="font-medium text-gray-900">{current.signataire}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400">Pièce jointe</p>
                    <p className="font-medium text-gray-900">{current.pieceJointe || '—'}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => updateStatus(current.id, 'valide')}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <CheckCircle2 size={14} /> Valider
                  </button>
                  <button
                    onClick={() => updateStatus(current.id, 'notifie')}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700"
                  >
                    <Bell size={14} /> Notifier
                  </button>
                  <button className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200">
                    <FileText size={14} /> PDF
                  </button>
                  <button
                    onClick={() => openEditOS(current)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold bg-amber-50 text-amber-600 hover:bg-amber-100"
                  >
                    <Edit3 size={14} /> Modifier
                  </button>
                  <button
                    onClick={() => deleteOS(current.id)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold bg-red-50 text-red-600 hover:bg-red-100"
                  >
                    <Trash2 size={14} /> Supprimer
                  </button>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Informations du Marché</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-400">Maître d'ouvrage</p>
                      <p className="font-medium text-gray-900">{currentProject.maitreOuvrage}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-400">Entreprise</p>
                      <p className="font-medium text-gray-900">{currentProject.entreprise}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-400">N° Marché</p>
                      <p className="font-mono font-medium text-violet-600">{currentProject.numeroMarche}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-400">Lieu</p>
                      <p className="font-medium text-gray-900">{currentProject.location}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center h-96">
              <div className="text-center">
                <ClipboardList size={48} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Sélectionnez un ordre de service</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouvel Ordre de Service</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Type d'OS</label>
                  <select
                    value={newOS.type}
                    onChange={(e) => setNewOS({ ...newOS, type: e.target.value as OSItem['type'] })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="demarrage">Démarrage</option>
                    <option value="arret">Arrêt</option>
                    <option value="reprise">Reprise</option>
                    <option value="modification">Modification</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                  <input
                    type="date"
                    value={newOS.date}
                    onChange={(e) => setNewOS({ ...newOS, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Objet</label>
                <textarea
                  value={newOS.objet}
                  onChange={(e) => setNewOS({ ...newOS, objet: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  rows={3}
                  placeholder="Décrire l'objet de l'ordre de service..."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Impact délai (jours)</label>
                  <input
                    type="number"
                    value={newOS.delaiImpact}
                    onChange={(e) => setNewOS({ ...newOS, delaiImpact: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Signataire</label>
                  <input
                    type="text"
                    value={newOS.signataire}
                    onChange={(e) => setNewOS({ ...newOS, signataire: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">
                  Annuler
                </button>
                <button onClick={createOS} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  <Save size={14} className="inline-block mr-2" /> Créer l'OS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
