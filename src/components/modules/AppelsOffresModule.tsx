import React, { useMemo, useState } from 'react';
import { 
  Calendar, Users,
  ChevronRight, Search, Plus, X, Edit3, Trash2
} from 'lucide-react';
import { mockTenders } from '../../data/administrationData';
import { formatCurrency, formatDate } from '../../utils/format';
import { TenderStatus } from '../../types/administration';
import { cn } from '../../utils/cn';

interface TenderForm {
  numAO: string;
  objet: string;
  estimation: number;
  dateOuverture: string;
  cautionProvisoire: number;
  status: TenderStatus;
  datePublication?: string;
}

const emptyForm: TenderForm = {
  numAO: '',
  objet: '',
  estimation: 0,
  dateOuverture: new Date().toISOString().split('T')[0],
  cautionProvisoire: 0,
  status: 'PREPARATION',
  datePublication: ''
};

const AppelsOffresModule: React.FC = () => {
  const [tenders, setTenders] = useState(mockTenders);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TenderForm>(emptyForm);

  const filteredTenders = useMemo(() => {
    return tenders.filter(tender => {
      const matchesSearch = 
        tender.objet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tender.numAO.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'ALL' || tender.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [tenders, searchTerm, filterStatus]);

  const getStatusBadge = (status: TenderStatus) => {
    switch (status) {
      case 'PREPARATION': 
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">En Préparation</span>;
      case 'PUBLICATION': 
        return <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">Publié</span>;
      case 'OUVERTURE_PLIS': 
        return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">Ouverture des Plis</span>;
      case 'EVALUATION': 
        return <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">En Jugement</span>;
      case 'ATTRIBUE': 
        return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">Attribué</span>;
      case 'INFRUCTUEUX': 
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">Infructueux</span>;
      default: return null;
    }
  };

  const getProgressWidth = (status: TenderStatus) => {
    switch (status) {
      case 'PREPARATION': return '20%';
      case 'PUBLICATION': return '40%';
      case 'OUVERTURE_PLIS': return '60%';
      case 'EVALUATION': return '80%';
      case 'ATTRIBUE': return '100%';
      case 'INFRUCTUEUX': return '100%';
      default: return '0%';
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (id: string) => {
    const tender = tenders.find((t) => t.id === id);
    if (!tender) return;
    setEditingId(id);
    setForm({
      numAO: tender.numAO,
      objet: tender.objet,
      estimation: tender.estimation,
      dateOuverture: tender.dateOuverture.split('T')[0],
      cautionProvisoire: tender.cautionProvisoire,
      status: tender.status,
      datePublication: tender.datePublication || ''
    });
    setShowModal(true);
  };

  const saveTender = () => {
    if (!form.numAO || !form.objet) return;
    if (editingId) {
      setTenders((prev) => prev.map((t) => (
        t.id === editingId
          ? {
              ...t,
              numAO: form.numAO,
              objet: form.objet,
              estimation: form.estimation,
              dateOuverture: form.dateOuverture,
              cautionProvisoire: form.cautionProvisoire,
              status: form.status,
              datePublication: form.datePublication
            }
          : t
      )));
    } else {
      setTenders((prev) => [
        {
          id: `AO-${Date.now()}`,
          numAO: form.numAO,
          objet: form.objet,
          estimation: form.estimation,
          dateOuverture: form.dateOuverture,
          cautionProvisoire: form.cautionProvisoire,
          status: form.status,
          datePublication: form.datePublication
        },
        ...prev
      ]);
    }
    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteTender = (id: string) => {
    setTenders((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appels d'Offres</h1>
          <p className="text-gray-500">Gestion de la phase pré-contractuelle et passation</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Créer un AO</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Rechercher un AO..." 
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white cursor-pointer"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="ALL">Tous les statuts</option>
          <option value="PUBLICATION">Publiés</option>
          <option value="EVALUATION">En Jugement</option>
          <option value="ATTRIBUE">Attribués</option>
        </select>
      </div>

      <div className="grid gap-4">
        {filteredTenders.map((tender) => (
          <div key={tender.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-mono text-xs font-bold bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {tender.numAO}
                  </span>
                  {getStatusBadge(tender.status)}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{tender.objet}</h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                  <div className="flex flex-col">
                    <span className="text-gray-500 text-xs mb-1">Estimation</span>
                    <span className="font-medium text-gray-900">{formatCurrency(tender.estimation)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500 text-xs mb-1">Caution Provisoire</span>
                    <span className="font-medium text-gray-900">{formatCurrency(tender.cautionProvisoire)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500 text-xs mb-1">Date Ouverture</span>
                    <span className="font-medium text-gray-900 flex items-center">
                      <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                      {formatDate(tender.dateOuverture)}
                    </span>
                  </div>
                   <div className="flex flex-col">
                    <span className="text-gray-500 text-xs mb-1">Concurrents</span>
                    <span className="font-medium text-gray-900 flex items-center">
                      <Users className="w-3 h-3 mr-1 text-gray-400" />
                      {tender.nbConcurrents || '-'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between items-end min-w-[150px]">
                {tender.attributaire && (
                  <div className="text-right mb-4 bg-green-50 p-2 rounded-lg border border-green-100">
                    <span className="text-xs text-green-700 block font-medium">Attributaire</span>
                    <span className="text-sm font-bold text-green-900">{tender.attributaire}</span>
                    <span className="text-xs text-green-700 block mt-1">{tender.montantOffre ? formatCurrency(tender.montantOffre) : ''}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(tender.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                  >
                    <Edit3 size={14} /> Modifier
                  </button>
                  <button
                    onClick={() => deleteTender(tender.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                  >
                    <Trash2 size={14} /> Supprimer
                  </button>
                </div>
                <button className="flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-medium mt-3">
                  Détails du dossier
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-xs text-gray-400 mb-2">
                <span>Préparation</span>
                <span>Publication</span>
                <span>Ouverture</span>
                <span>Jugement</span>
                <span>Attribution</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                  className={cn('h-full rounded-full transition-all duration-1000', tender.status === 'INFRUCTUEUX' ? 'bg-red-500' : 'bg-indigo-500')}
                  style={{ width: getProgressWidth(tender.status) }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">{editingId ? 'Modifier l\'appel d\'offres' : 'Nouvel appel d\'offres'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Numéro AO</label>
                  <input
                    type="text"
                    value={form.numAO}
                    onChange={(e) => setForm({ ...form, numAO: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Statut</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as TenderStatus })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="PREPARATION">Préparation</option>
                    <option value="PUBLICATION">Publication</option>
                    <option value="OUVERTURE_PLIS">Ouverture plis</option>
                    <option value="EVALUATION">Évaluation</option>
                    <option value="ATTRIBUE">Attribué</option>
                    <option value="INFRUCTUEUX">Infructueux</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Objet</label>
                <input
                  type="text"
                  value={form.objet}
                  onChange={(e) => setForm({ ...form, objet: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Estimation (DH)</label>
                  <input
                    type="number"
                    value={form.estimation}
                    onChange={(e) => setForm({ ...form, estimation: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Caution provisoire</label>
                  <input
                    type="number"
                    value={form.cautionProvisoire}
                    onChange={(e) => setForm({ ...form, cautionProvisoire: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date ouverture</label>
                  <input
                    type="date"
                    value={form.dateOuverture}
                    onChange={(e) => setForm({ ...form, dateOuverture: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date publication</label>
                  <input
                    type="date"
                    value={form.datePublication}
                    onChange={(e) => setForm({ ...form, datePublication: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">
                  Annuler
                </button>
                <button onClick={saveTender} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  {editingId ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppelsOffresModule;
