import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  FileText,
  Tag,
  TrendingDown,
  Building2,
  AlertCircle,
  CheckCircle2,
  X,
  Filter,
  Edit3,
  Trash2
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/format';

interface Depense {
  id: string;
  date: string;
  fournisseur: string;
  designation: string;
  categorie: 'Materiaux' | 'Sous-traitance' | 'Frais Généraux' | 'Location' | 'Carburant';
  montantHT: number;
  tva: number;
  montantTTC: number;
  statut: 'Payé' | 'En attente' | 'Retard';
  dateEcheance: string;
  pieceJointe?: boolean;
}

const mockDepenses: Depense[] = [
  {
    id: 'D-2024-001',
    date: '2024-03-01',
    fournisseur: 'LAFARGE HOLCIM',
    designation: 'Livraison Béton B25 - Fondations Bloc A',
    categorie: 'Materiaux',
    montantHT: 45000,
    tva: 9000,
    montantTTC: 54000,
    statut: 'Payé',
    dateEcheance: '2024-03-30',
    pieceJointe: true
  },
  {
    id: 'D-2024-002',
    date: '2024-03-05',
    fournisseur: 'SONASID',
    designation: 'Acier HA 12mm & 14mm',
    categorie: 'Materiaux',
    montantHT: 120000,
    tva: 24000,
    montantTTC: 144000,
    statut: 'En attente',
    dateEcheance: '2024-04-05',
    pieceJointe: true
  },
  {
    id: 'D-2024-003',
    date: '2024-03-10',
    fournisseur: 'LOCATION MATOS',
    designation: 'Location Grue à tour (Mois Mars)',
    categorie: 'Location',
    montantHT: 25000,
    tva: 5000,
    montantTTC: 30000,
    statut: 'En attente',
    dateEcheance: '2024-03-31',
    pieceJointe: false
  },
  {
    id: 'D-2024-004',
    date: '2024-03-12',
    fournisseur: 'ELEC PRO MAROC',
    designation: 'Sous-traitance Pose CFO/CFA Niveau 1',
    categorie: 'Sous-traitance',
    montantHT: 35000,
    tva: 7000,
    montantTTC: 42000,
    statut: 'Retard',
    dateEcheance: '2024-02-28',
    pieceJointe: true
  }
];

const categories: Depense['categorie'][] = ['Materiaux', 'Sous-traitance', 'Frais Généraux', 'Location', 'Carburant'];

const DepensesModule: React.FC = () => {
  const [depenses, setDepenses] = useState<Depense[]>(mockDepenses);
  const [filterCategorie, setFilterCategorie] = useState<Depense['categorie'] | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<Depense['statut'] | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDepenseId, setEditingDepenseId] = useState<string | null>(null);
  const [newDepense, setNewDepense] = useState({
    date: new Date().toISOString().split('T')[0],
    fournisseur: '',
    designation: '',
    categorie: 'Materiaux' as Depense['categorie'],
    montantHT: 0,
    tva: 20,
    statut: 'En attente' as Depense['statut'],
    dateEcheance: new Date().toISOString().split('T')[0],
    pieceJointe: false
  });

  const totals = useMemo(() => {
    const totalHT = depenses.reduce((acc, curr) => acc + curr.montantHT, 0);
    const totalTTC = depenses.reduce((acc, curr) => acc + curr.montantTTC, 0);
    const totalImpaye = depenses.filter(d => d.statut !== 'Payé').reduce((acc, curr) => acc + curr.montantTTC, 0);
    const totalMateriaux = depenses.filter(d => d.categorie === 'Materiaux').reduce((acc, curr) => acc + curr.montantTTC, 0);
    return { totalHT, totalTTC, totalImpaye, totalMateriaux };
  }, [depenses]);

  const filteredDepenses = useMemo(() => {
    return depenses
      .filter(d => filterCategorie === 'All' || d.categorie === filterCategorie)
      .filter(d => filterStatus === 'All' || d.statut === filterStatus)
      .filter(d =>
        d.fournisseur.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.designation.toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [depenses, filterCategorie, filterStatus, searchTerm]);

  const getStatusColor = (status: Depense['statut']) => {
    switch (status) {
      case 'Payé': return 'bg-green-100 text-green-800';
      case 'En attente': return 'bg-yellow-100 text-yellow-800';
      case 'Retard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const resetDepenseForm = () => {
    setNewDepense({
      date: new Date().toISOString().split('T')[0],
      fournisseur: '',
      designation: '',
      categorie: 'Materiaux',
      montantHT: 0,
      tva: 20,
      statut: 'En attente',
      dateEcheance: new Date().toISOString().split('T')[0],
      pieceJointe: false
    });
    setEditingDepenseId(null);
  };

  const handleCreateDepense = () => {
    if (!newDepense.fournisseur || !newDepense.designation) return;
    const montantHT = Number(newDepense.montantHT || 0);
    const tva = Number(newDepense.tva || 0);
    const montantTTC = montantHT * (1 + tva / 100);

    const created: Depense = {
      id: `D-${new Date().getFullYear()}-${String(depenses.length + 1).padStart(3, '0')}`,
      date: newDepense.date,
      fournisseur: newDepense.fournisseur,
      designation: newDepense.designation,
      categorie: newDepense.categorie,
      montantHT,
      tva,
      montantTTC,
      statut: newDepense.statut,
      dateEcheance: newDepense.dateEcheance,
      pieceJointe: newDepense.pieceJointe
    };

    setDepenses((prev) => [created, ...prev]);
    setShowModal(false);
    resetDepenseForm();
  };

  const handleUpdateDepense = () => {
    if (!editingDepenseId) return;
    if (!newDepense.fournisseur || !newDepense.designation) return;
    const montantHT = Number(newDepense.montantHT || 0);
    const tva = Number(newDepense.tva || 0);
    const montantTTC = montantHT * (1 + tva / 100);

    setDepenses((prev) =>
      prev.map((d) =>
        d.id === editingDepenseId
          ? {
              ...d,
              date: newDepense.date,
              fournisseur: newDepense.fournisseur,
              designation: newDepense.designation,
              categorie: newDepense.categorie,
              montantHT,
              tva,
              montantTTC,
              statut: newDepense.statut,
              dateEcheance: newDepense.dateEcheance,
              pieceJointe: newDepense.pieceJointe
            }
          : d
      )
    );

    setShowModal(false);
    resetDepenseForm();
  };

  const markAsPaid = (id: string) => {
    setDepenses((prev) => prev.map((d) => (d.id === id ? { ...d, statut: 'Payé' } : d)));
  };

  const handleEditDepense = (depense: Depense) => {
    setEditingDepenseId(depense.id);
    setNewDepense({
      date: depense.date,
      fournisseur: depense.fournisseur,
      designation: depense.designation,
      categorie: depense.categorie,
      montantHT: depense.montantHT,
      tva: depense.tva,
      statut: depense.statut,
      dateEcheance: depense.dateEcheance,
      pieceJointe: depense.pieceJointe || false
    });
    setShowModal(true);
  };

  const handleDeleteDepense = (id: string) => {
    setDepenses((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dépenses & Achats</h2>
          <p className="text-sm text-gray-500 mt-1">Saisie des factures fournisseurs et suivi des paiements</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Saisir une Dépense
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Dépenses TTC</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totals.totalTTC)}</h3>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-600">
            <span className="text-red-600 font-medium mr-2">+12%</span>
            <span>vs mois dernier</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Reste à Payer</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totals.totalImpaye)}</h3>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '45%' }}></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Part Matériaux</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totals.totalMateriaux)}</h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-600">
            <span>Principal poste de dépense</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Montant HT</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totals.totalHT)}</h3>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-600">TVA 20% incluse</div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Rechercher une facture..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <select
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={filterCategorie}
              onChange={(e) => setFilterCategorie(e.target.value as Depense['categorie'] | 'All')}
            >
              <option value="All">Toutes catégories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <select
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as Depense['statut'] | 'All')}
          >
            <option value="All">Tous statuts</option>
            <option value="Payé">Payé</option>
            <option value="En attente">En attente</option>
            <option value="Retard">Retard</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Référence</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Fournisseur / Tiers</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Catégorie</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Montant TTC</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Échéance</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Statut</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredDepenses.map((depense) => (
              <tr key={depense.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{depense.id}</div>
                  <div className="text-xs text-gray-500 truncate max-w-[150px]">{depense.designation}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{formatDate(depense.date)}</td>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{depense.fournisseur}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    <Tag className="w-3 h-3 mr-1" />
                    {depense.categorie}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-medium text-gray-900">
                  {formatCurrency(depense.montantTTC)}
                </td>
                <td className="px-6 py-4 text-center text-sm text-gray-600">{formatDate(depense.dateEcheance)}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(depense.statut)}`}>
                    {depense.statut}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {depense.statut !== 'Payé' && (
                    <button
                      onClick={() => markAsPaid(depense.id)}
                      className="text-xs font-semibold text-emerald-600 hover:underline"
                    >
                      Marquer payé
                    </button>
                  )}
                  <button
                    onClick={() => handleEditDepense(depense)}
                    className="text-gray-400 hover:text-blue-600 transition-colors"
                    title="Modifier"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteDepense(depense.id)}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button className="text-gray-400 hover:text-blue-600 transition-colors" title="Pièce jointe">
                    <FileText className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">{editingDepenseId ? 'Modifier dépense' : 'Nouvelle dépense'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                  <input
                    type="date"
                    value={newDepense.date}
                    onChange={(e) => setNewDepense({ ...newDepense, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date d'échéance</label>
                  <input
                    type="date"
                    value={newDepense.dateEcheance}
                    onChange={(e) => setNewDepense({ ...newDepense, dateEcheance: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Fournisseur</label>
                <input
                  value={newDepense.fournisseur}
                  onChange={(e) => setNewDepense({ ...newDepense, fournisseur: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Désignation</label>
                <input
                  value={newDepense.designation}
                  onChange={(e) => setNewDepense({ ...newDepense, designation: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Catégorie</label>
                  <select
                    value={newDepense.categorie}
                    onChange={(e) => setNewDepense({ ...newDepense, categorie: e.target.value as Depense['categorie'] })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Montant HT</label>
                  <input
                    type="number"
                    value={newDepense.montantHT}
                    onChange={(e) => setNewDepense({ ...newDepense, montantHT: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">TVA (%)</label>
                  <input
                    type="number"
                    value={newDepense.tva}
                    onChange={(e) => setNewDepense({ ...newDepense, tva: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Statut</label>
                  <select
                    value={newDepense.statut}
                    onChange={(e) => setNewDepense({ ...newDepense, statut: e.target.value as Depense['statut'] })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="Payé">Payé</option>
                    <option value="En attente">En attente</option>
                    <option value="Retard">Retard</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    checked={newDepense.pieceJointe}
                    onChange={(e) => setNewDepense({ ...newDepense, pieceJointe: e.target.checked })}
                  />
                  <span className="text-xs text-gray-500">Pièce jointe disponible</span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Montant TTC</span>
                <span className="text-sm font-bold text-violet-700">
                  {formatCurrency(Number(newDepense.montantHT || 0) * (1 + Number(newDepense.tva || 0) / 100))}
                </span>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => { setShowModal(false); resetDepenseForm(); }} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">
                  Annuler
                </button>
                <button onClick={editingDepenseId ? handleUpdateDepense : handleCreateDepense} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  {editingDepenseId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepensesModule;
