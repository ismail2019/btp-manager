import React, { useState } from 'react';
import {
  Shield,
  Plus,
  Search,
  Calendar,
  Building2,
  FileCheck,
  AlertTriangle,
  Banknote,
  Download,
  Edit3,
  Trash2,
  X
} from 'lucide-react';
import { Project } from '../../types';
import { formatCurrency } from '../../utils/format';

interface Caution {
  id: string;
  type: 'Provisoire' | 'Définitive' | 'Retenue de Garantie' | 'Avance';
  montant: number;
  banque: string;
  reference: string;
  dateDepot: string;
  dateExpiration: string;
  statut: 'Active' | 'Restituée' | 'Confisquée' | 'Expirée';
  marketId: string;
  marketName: string;
  entreprise: string;
}

interface CautionnementsModuleProps {
  currentProject: Project;
}

const CautionnementsModule: React.FC<CautionnementsModuleProps> = ({ currentProject }) => {
  const [cautions, setCautions] = useState<Caution[]>([
    {
      id: '1',
      type: 'Définitive',
      montant: (currentProject.montantInitialHT * 1.2) * 0.03,
      banque: 'Banque Populaire',
      reference: 'CD-2024-889',
      dateDepot: '2024-01-15',
      dateExpiration: '2025-01-15',
      statut: 'Active',
      marketId: currentProject.id,
      marketName: currentProject.name,
      entreprise: 'Travaux Maroc Sud'
    },
    {
      id: '2',
      type: 'Avance',
      montant: (currentProject.montantInitialHT * 1.2) * 0.10,
      banque: 'Attijariwafa Bank',
      reference: 'CA-2024-112',
      dateDepot: '2024-02-01',
      dateExpiration: '2024-08-01',
      statut: 'Active',
      marketId: currentProject.id,
      marketName: currentProject.name,
      entreprise: 'Travaux Maroc Sud'
    }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newCaution, setNewCaution] = useState<Partial<Caution>>({
    type: 'Définitive',
    statut: 'Active',
    banque: '',
    reference: '',
    montant: 0,
    dateDepot: new Date().toISOString().split('T')[0],
    dateExpiration: new Date().toISOString().split('T')[0]
  });

  const resetForm = () => {
    setNewCaution({
      type: 'Définitive',
      statut: 'Active',
      banque: '',
      reference: '',
      montant: 0,
      dateDepot: new Date().toISOString().split('T')[0],
      dateExpiration: new Date().toISOString().split('T')[0]
    });
    setEditingId(null);
  };

  const handleSaveCaution = () => {
    if (!newCaution.banque || !newCaution.montant) return;

    if (editingId) {
      setCautions((prev) => prev.map((c) => c.id === editingId ? {
        ...c,
        type: newCaution.type as Caution['type'],
        montant: Number(newCaution.montant),
        banque: newCaution.banque || '',
        reference: newCaution.reference || '',
        dateDepot: newCaution.dateDepot || c.dateDepot,
        dateExpiration: newCaution.dateExpiration || c.dateExpiration,
        statut: (newCaution.statut as Caution['statut']) || c.statut
      } : c));
      setShowForm(false);
      resetForm();
      return;
    }

    const caution: Caution = {
      id: Date.now().toString(),
      type: newCaution.type as Caution['type'],
      montant: Number(newCaution.montant),
      banque: newCaution.banque || '',
      reference: newCaution.reference || '',
      dateDepot: newCaution.dateDepot || new Date().toISOString().split('T')[0],
      dateExpiration: newCaution.dateExpiration || new Date().toISOString().split('T')[0],
      statut: (newCaution.statut as Caution['statut']) || 'Active',
      marketId: currentProject.id,
      marketName: currentProject.name,
      entreprise: 'Entreprise Assignée'
    };

    setCautions([...cautions, caution]);
    setShowForm(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    setCautions((prev) => prev.filter((c) => c.id !== id));
  };

  const handleEdit = (caution: Caution) => {
    setEditingId(caution.id);
    setNewCaution({
      type: caution.type,
      statut: caution.statut,
      banque: caution.banque,
      reference: caution.reference,
      montant: caution.montant,
      dateDepot: caution.dateDepot,
      dateExpiration: caution.dateExpiration
    });
    setShowForm(true);
  };



  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 border-green-200';
      case 'Restituée': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Confisquée': return 'bg-red-100 text-red-800 border-red-200';
      case 'Expirée': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredCautions = cautions.filter(c => 
    c.banque.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalGarantie = filteredCautions
    .filter(c => c.statut === 'Active')
    .reduce((sum, c) => sum + c.montant, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            Gestion des Cautions Bancaires
          </h2>
          <p className="text-slate-500 mt-1">Suivi des garanties financières du marché</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
            <p className="text-xs text-indigo-600 font-medium uppercase">Total Garanti (Actif)</p>
            <p className="text-xl font-bold text-indigo-700">{formatCurrency(totalGarantie)}</p>
          </div>
          <button 
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nouvelle Caution
          </button>
        </div>
      </div>

      <div className="flex gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Rechercher par banque, référence ou type..." 
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCautions.map((caution) => (
          <div key={caution.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            <div className="p-5">
              <div className="flex justify-between items-start mb-4">
                <div className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(caution.statut)}`}>
                  {caution.statut}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(caution)}
                    className="text-slate-400 hover:text-indigo-600 transition-colors"
                    title="Modifier"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(caution.id)}
                    className="text-slate-400 hover:text-red-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button className="text-slate-400 hover:text-indigo-600 transition-colors" title="Télécharger">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                  <Banknote className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{formatCurrency(caution.montant)}</h3>
                  <p className="text-sm text-slate-500 font-medium">{caution.type}</p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Banque
                  </span>
                  <span className="font-medium text-slate-700">{caution.banque}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <FileCheck className="w-4 h-4" /> Référence
                  </span>
                  <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{caution.reference}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Expiration
                  </span>
                  <span className={`font-medium ${new Date(caution.dateExpiration) < new Date() ? 'text-red-600' : 'text-slate-700'}`}>
                    {new Date(caution.dateExpiration).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex justify-between items-center">
               <span className="text-xs text-slate-500">Déposée le {new Date(caution.dateDepot).toLocaleDateString('fr-FR')}</span>
               {caution.statut === 'Active' && (
                 <button className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline">
                   Demander mainlevée
                 </button>
               )}
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800">
                {editingId ? 'Modifier la caution' : 'Enregistrer une Caution'}
              </h3>
              <button onClick={() => { setShowForm(false); resetForm(); }} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type de Caution</label>
                <select 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={newCaution.type}
                  onChange={e => setNewCaution({...newCaution, type: e.target.value as any})}
                >
                  <option value="Provisoire">Provisoire (Appel d'offre)</option>
                  <option value="Définitive">Définitive (3% Marché)</option>
                  <option value="Retenue de Garantie">Retenue de Garantie (10%)</option>
                  <option value="Avance">Restitution d'Avance</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Banque Émettrice</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={newCaution.banque}
                  onChange={e => setNewCaution({...newCaution, banque: e.target.value})}
                  placeholder="Ex: Banque Populaire"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Montant (DH)</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={newCaution.montant}
                    onChange={e => setNewCaution({...newCaution, montant: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Référence</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={newCaution.reference}
                    onChange={e => setNewCaution({...newCaution, reference: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date Dépôt</label>
                  <input 
                    type="date" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={newCaution.dateDepot}
                    onChange={e => setNewCaution({...newCaution, dateDepot: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date Expiration</label>
                  <input 
                    type="date" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={newCaution.dateExpiration}
                    onChange={e => setNewCaution({...newCaution, dateExpiration: e.target.value})}
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">
                  La caution définitive doit rester valide jusqu'à la réception définitive du marché.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => { setShowForm(false); resetForm(); }}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Annuler
                </button>
                <button 
                  onClick={handleSaveCaution}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-sm"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CautionnementsModule;
