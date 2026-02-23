import React, { useState, useMemo } from 'react';
import {
  ShoppingCart,
  Plus,
  Search,
  Truck,
  Users,
  Building2,
  FileText,
  X,
  CreditCard,
  PackageCheck
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/format';
import { usePersistentState } from '../../hooks/usePersistentState';

interface Fournisseur {
  id: string;
  nom: string;
  ice: string;
  categorie: string;
  contact: string;
  telephone: string;
  statut: 'Actif' | 'Inactif';
  projetsAffectes: string[];
}

interface LigneBC {
  id: string;
  designation: string;
  quantite: number;
  unite: string;
  prixUnitaire: number;
}

interface BonCommande {
  id: string;
  ref: string;
  date: string;
  fournisseurId: string;
  fournisseurNom: string;
  projet: string;
  lignes: LigneBC[];
  montantHT: number;
  montantTTC: number;
  statut: 'Brouillon' | 'Envoyé' | 'Partiellement Livré' | 'Soldé';
  dateLivraisonPrevue: string;
}

interface BonLivraison {
  id: string;
  ref: string;
  date: string;
  refCommande: string;
  fournisseur: string;
  montantTotal: number;
  statut: 'Conforme' | 'Non Conforme' | 'En attente';
}

const AchatsCommandesModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'fournisseurs' | 'bc' | 'bl'>('bc');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Persistent DB States
  const [fournisseurs, setFournisseurs] = usePersistentState<Fournisseur[]>('db_fournisseurs', [
    { id: 'F1', nom: 'LAFARGE HOLCIM', ice: '123456789', categorie: 'Cimenterie', contact: 'Ahmed Benali', telephone: '0661234567', statut: 'Actif', projetsAffectes: ['Construction Siège'] },
    { id: 'F2', nom: 'SONASID', ice: '987654321', categorie: 'Aciérie', contact: 'Karim Tazi', telephone: '0669876543', statut: 'Actif', projetsAffectes: ['Construction Siège', 'Villa Résidentielle'] }
  ]);

  const [commandes, setCommandes] = usePersistentState<BonCommande[]>('db_commandes', [
    {
      id: 'BC1',
      ref: 'BC-001/2024',
      date: new Date().toISOString().split('T')[0],
      fournisseurId: 'F1',
      fournisseurNom: 'LAFARGE HOLCIM',
      projet: 'Construction Siège',
      lignes: [{ id: 'L1', designation: 'Ciment CPJ 45', quantite: 100, unite: 'T', prixUnitaire: 850 }],
      montantHT: 85000,
      montantTTC: 102000,
      statut: 'Envoyé',
      dateLivraisonPrevue: new Date().toISOString().split('T')[0]
    }
  ]);

  const [livraisons] = usePersistentState<BonLivraison[]>('db_livraisons', []);

  // Modals
  const [showFournisseurModal, setShowFournisseurModal] = useState(false);
  const [showBCModal, setShowBCModal] = useState(false);

  // Forms
  const [newFournisseur, setNewFournisseur] = useState<Partial<Fournisseur>>({ statut: 'Actif', projetsAffectes: ['Construction Siège'] });
  const [newBC, setNewBC] = useState<Partial<BonCommande>>({
    date: new Date().toISOString().split('T')[0],
    dateLivraisonPrevue: new Date().toISOString().split('T')[0],
    statut: 'Brouillon',
    lignes: [],
    projet: 'Construction Siège'
  });
  const [newLigne, setNewLigne] = useState<Partial<LigneBC>>({ quantite: 1, prixUnitaire: 0, unite: 'U' });

  // Filters
  const filteredFournisseurs = useMemo(() => fournisseurs.filter(f => f.nom.toLowerCase().includes(searchTerm.toLowerCase())), [fournisseurs, searchTerm]);
  const filteredCommandes = useMemo(() => commandes.filter(bc => bc.fournisseurNom.toLowerCase().includes(searchTerm.toLowerCase()) || bc.ref.toLowerCase().includes(searchTerm.toLowerCase())), [commandes, searchTerm]);
  const filteredLivraisons = useMemo(() => livraisons.filter(bl => bl.fournisseur.toLowerCase().includes(searchTerm.toLowerCase()) || bl.ref.toLowerCase().includes(searchTerm.toLowerCase())), [livraisons, searchTerm]);

  // Actions Fournisseurs
  const handleSaveFournisseur = () => {
    if (!newFournisseur.nom) return;
    const f: Fournisseur = {
      id: newFournisseur.id || `F-${Date.now()}`,
      nom: newFournisseur.nom,
      ice: newFournisseur.ice || '-',
      categorie: newFournisseur.categorie || 'Autre',
      contact: newFournisseur.contact || '-',
      telephone: newFournisseur.telephone || '-',
      statut: newFournisseur.statut || 'Actif',
      projetsAffectes: newFournisseur.projetsAffectes || []
    };
    if (newFournisseur.id) {
      setFournisseurs(prev => prev.map(p => p.id === f.id ? f : p));
    } else {
      setFournisseurs(prev => [...prev, f]);
    }
    setShowFournisseurModal(false);
    setNewFournisseur({ statut: 'Actif', projetsAffectes: ['Construction Siège'] });
  };

  // Actions BC
  const addLigneBC = () => {
    if (!newLigne.designation || !newLigne.quantite || !newLigne.prixUnitaire) return;
    const ligne: LigneBC = {
      id: `L-${Date.now()}`,
      designation: newLigne.designation,
      quantite: Number(newLigne.quantite),
      unite: newLigne.unite || 'U',
      prixUnitaire: Number(newLigne.prixUnitaire)
    };
    setNewBC(prev => ({
      ...prev,
      lignes: [...(prev.lignes || []), ligne]
    }));
    setNewLigne({ quantite: 1, prixUnitaire: 0, unite: 'U' });
  };

  const removeLigneBC = (id: string) => {
    setNewBC(prev => ({
      ...prev,
      lignes: (prev.lignes || []).filter(l => l.id !== id)
    }));
  };

  const handleCreateBC = () => {
    if (!newBC.fournisseurId || !(newBC.lignes?.length)) return;
    const fournisseur = fournisseurs.find(f => f.id === newBC.fournisseurId);
    
    const montantHT = (newBC.lignes || []).reduce((acc, l) => acc + (l.quantite * l.prixUnitaire), 0);
    
    const bc: BonCommande = {
      id: `BC-${Date.now()}`,
      ref: `BC-${String(commandes.length + 1).padStart(3, '0')}/${new Date().getFullYear()}`,
      date: newBC.date || new Date().toISOString().split('T')[0],
      fournisseurId: newBC.fournisseurId,
      fournisseurNom: fournisseur?.nom || 'Inconnu',
      projet: newBC.projet || '-',
      lignes: newBC.lignes || [],
      montantHT,
      montantTTC: montantHT * 1.2,
      statut: 'Envoyé',
      dateLivraisonPrevue: newBC.dateLivraisonPrevue || new Date().toISOString().split('T')[0],
    };

    setCommandes(prev => [bc, ...prev]);
    setShowBCModal(false);
    setNewBC({ date: new Date().toISOString().split('T')[0], statut: 'Brouillon', lignes: [], projet: 'Construction Siège' });
  };

  const currentProjectFournisseurs = fournisseurs.filter(f => f.statut === 'Actif' && f.projetsAffectes.includes(newBC.projet || 'Construction Siège'));

  // Helpers
  const getStatusBadge = (statut: string) => {
    switch (statut) {
      case 'Actif':
      case 'Soldé':
      case 'Conforme':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Brouillon':
      case 'En attente':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Envoyé':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Partiellement Livré':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Inactif':
      case 'Non Conforme':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-violet-100 to-blue-100 p-3 rounded-xl border border-violet-200/50">
              <ShoppingCart className="h-6 w-6 text-violet-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Achats & Commandes</h1>
              <p className="text-gray-500 text-sm mt-1">Gérez vos fournisseurs et vos approvisionnements chantier</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            {activeTab === 'fournisseurs' && (
              <button onClick={() => setShowFournisseurModal(true)} className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
                <Plus className="h-4 w-4" /> Nouveau Fournisseur
              </button>
            )}
            {activeTab === 'bc' && (
              <button onClick={() => setShowBCModal(true)} className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
                <Plus className="h-4 w-4" /> Nouvelle Commande
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-lg">
            <ShoppingCart className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Commandes en cours</p>
            <p className="text-2xl font-bold text-gray-900">{commandes.filter(c => c.statut === 'Envoyé' || c.statut === 'Partiellement Livré').length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-violet-50 p-3 rounded-lg">
            <CreditCard className="h-6 w-6 text-violet-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Montant Engagé</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(commandes.reduce((acc, c) => acc + c.montantTTC, 0))}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-orange-50 p-3 rounded-lg">
            <Truck className="h-6 w-6 text-orange-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Livraisons Attendues</p>
            <p className="text-2xl font-bold text-gray-900">{commandes.filter(c => c.statut === 'Envoyé').length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-green-50 p-3 rounded-lg">
            <Building2 className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Fournisseurs Actifs</p>
            <p className="text-2xl font-bold text-gray-900">{fournisseurs.filter(f => f.statut === 'Actif').length}</p>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-2 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex space-x-1 bg-gray-50 p-1 rounded-lg w-full sm:w-auto">
          <button onClick={() => setActiveTab('bc')} className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-md transition-all ${activeTab === 'bc' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
            <ShoppingCart className="h-4 w-4" /> Commandes
          </button>
          <button onClick={() => setActiveTab('bl')} className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-md transition-all ${activeTab === 'bl' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
            <Truck className="h-4 w-4" /> Réceptions
          </button>
          <button onClick={() => setActiveTab('fournisseurs')} className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-md transition-all ${activeTab === 'fournisseurs' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
            <Users className="h-4 w-4" /> Fournisseurs
          </button>
        </div>
        
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Content: Fournisseurs */}
      {activeTab === 'fournisseurs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFournisseurs.map(f => (
            <div key={f.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
              <div className="p-5 border-b border-gray-50 bg-gradient-to-b from-gray-50/50 to-white">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-violet-100 p-2 rounded-lg text-violet-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{f.nom}</h3>
                      <p className="text-xs text-gray-500">{f.categorie}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 border rounded-full text-[10px] uppercase tracking-wider font-bold ${getStatusBadge(f.statut)}`}>
                    {f.statut}
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs mb-1">ICE</p>
                    <p className="font-medium text-gray-900">{f.ice}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Contact</p>
                    <p className="font-medium text-gray-900">{f.contact}</p>
                  </div>
                </div>
                <div>
                  <p className="text-gray-500 text-xs mb-1">Téléphone</p>
                  <p className="font-medium text-gray-900">{f.telephone}</p>
                </div>
                <div className="pt-3 border-t border-gray-100 mt-4">
                  <p className="text-gray-500 text-xs mb-2 flex items-center gap-1">
                    <PackageCheck className="h-3 w-3" /> Chantiers affectés
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {f.projetsAffectes.map(p => (
                      <span key={p} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md border border-gray-200">{p}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredFournisseurs.length === 0 && (
            <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-gray-100 border-dashed">
              <Building2 className="mx-auto h-8 w-8 text-gray-300 mb-2" />
              <p>Aucun fournisseur trouvé.</p>
            </div>
          )}
        </div>
      )}

      {/* Content: BC */}
      {activeTab === 'bc' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Réf. Commande</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Fournisseur</th>
                  <th className="px-6 py-4 font-semibold text-right">Montant TTC</th>
                  <th className="px-6 py-4 font-semibold">Livraison Prévue</th>
                  <th className="px-6 py-4 font-semibold text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCommandes.map(bc => (
                  <tr key={bc.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-violet-500" /> {bc.ref}
                    </td>
                    <td className="px-6 py-4">{formatDate(bc.date)}</td>
                    <td className="px-6 py-4 font-medium">{bc.fournisseurNom}</td>
                    <td className="px-6 py-4 text-right font-bold text-gray-900">{formatCurrency(bc.montantTTC)}</td>
                    <td className="px-6 py-4">{formatDate(bc.dateLivraisonPrevue)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex px-2.5 py-1 border rounded-full text-[10px] uppercase tracking-wider font-bold ${getStatusBadge(bc.statut)}`}>
                        {bc.statut}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredCommandes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Content: BL (Mockup since logic was omitted but structure is requested) */}
      {activeTab === 'bl' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">N° BL</th>
                  <th className="px-6 py-4 font-semibold">Date de réception</th>
                  <th className="px-6 py-4 font-semibold">Lié à la Commande</th>
                  <th className="px-6 py-4 font-semibold">Fournisseur</th>
                  <th className="px-6 py-4 font-semibold text-center">Statut Qualité</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLivraisons.map(bl => (
                  <tr key={bl.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900 flex items-center gap-2">
                      <Truck className="h-4 w-4 text-orange-500" /> {bl.ref}
                    </td>
                    <td className="px-6 py-4">{formatDate(bl.date)}</td>
                    <td className="px-6 py-4 font-medium text-violet-600">{bl.refCommande}</td>
                    <td className="px-6 py-4">{bl.fournisseur}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex px-2.5 py-1 border rounded-full text-[10px] uppercase tracking-wider font-bold ${getStatusBadge(bl.statut)}`}>
                        {bl.statut}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredLivraisons.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <Truck className="mx-auto h-8 w-8 text-gray-300 mb-3" />
                      <p>Aucun bon de livraison enregistré.</p>
                      <p className="text-xs text-gray-400 mt-1">Les livraisons s'ajouteront ici lorsqu'une commande est réceptionnée.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Fournisseur */}
      {showFournisseurModal && (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="font-bold text-xl text-gray-900">Nouveau Fournisseur</h3>
              <button onClick={() => setShowFournisseurModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Raison Sociale</label>
                <input type="text" placeholder="Ex: LAFARGE HOLCIM" value={newFournisseur.nom || ''} onChange={e => setNewFournisseur({...newFournisseur, nom: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ICE</label>
                  <input type="text" placeholder="N° ICE" value={newFournisseur.ice || ''} onChange={e => setNewFournisseur({...newFournisseur, ice: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                  <select value={newFournisseur.categorie || ''} onChange={e => setNewFournisseur({...newFournisseur, categorie: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all">
                    <option value="">Sélectionner...</option>
                    <option value="Cimenterie">Cimenterie</option>
                    <option value="Aciérie">Aciérie</option>
                    <option value="Quincaillerie">Quincaillerie</option>
                    <option value="Prestation">Prestation / Service</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact (Nom)</label>
                  <input type="text" placeholder="Nom du responsable" value={newFournisseur.contact || ''} onChange={e => setNewFournisseur({...newFournisseur, contact: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <input type="text" placeholder="06..." value={newFournisseur.telephone || ''} onChange={e => setNewFournisseur({...newFournisseur, telephone: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button onClick={() => setShowFournisseurModal(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Annuler</button>
              <button onClick={handleSaveFournisseur} className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm">Enregistrer le fournisseur</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Bon de Commande */}
      {showBCModal && (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-slide-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="font-bold text-xl text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-violet-600" /> Nouveau Bon de Commande
              </h3>
              <button onClick={() => setShowBCModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50">
              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm mb-6">
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2">Informations Générales</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fournisseur (Affectés au projet)</label>
                    <select value={newBC.fournisseurId || ''} onChange={e => setNewBC({...newBC, fournisseurId: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all text-sm">
                      <option value="">Sélectionnez un fournisseur...</option>
                      {currentProjectFournisseurs.map(f => <option key={f.id} value={f.id}>{f.nom} ({f.categorie})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de livraison exigée</label>
                    <input type="date" value={newBC.dateLivraisonPrevue} onChange={e => setNewBC({...newBC, dateLivraisonPrevue: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all text-sm" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm mb-6">
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2">Lignes de la Commande</h4>
                <div className="flex flex-wrap md:flex-nowrap gap-3 mb-4 items-end">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Désignation de l'article</label>
                    <input type="text" placeholder="Ex: Ciment CPJ 45" value={newLigne.designation || ''} onChange={e => setNewLigne({...newLigne, designation: e.target.value})} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                  </div>
                  <div className="w-24">
                    <label className="block text-xs text-gray-500 mb-1">Quantité</label>
                    <input type="number" placeholder="Qté" value={newLigne.quantite || ''} onChange={e => setNewLigne({...newLigne, quantite: Number(e.target.value)})} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                  </div>
                  <div className="w-24">
                    <label className="block text-xs text-gray-500 mb-1">Unité</label>
                    <select value={newLigne.unite || 'U'} onChange={e => setNewLigne({...newLigne, unite: e.target.value})} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                      <option value="U">U</option>
                      <option value="T">T</option>
                      <option value="Kg">Kg</option>
                      <option value="m²">m²</option>
                      <option value="m³">m³</option>
                      <option value="ml">ml</option>
                      <option value="Forfait">Forfait</option>
                    </select>
                  </div>
                  <div className="w-32">
                    <label className="block text-xs text-gray-500 mb-1">Prix Unitaire</label>
                    <input type="number" placeholder="PU" value={newLigne.prixUnitaire || ''} onChange={e => setNewLigne({...newLigne, prixUnitaire: Number(e.target.value)})} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                  </div>
                  <button onClick={addLigneBC} className="px-4 py-2 bg-gray-900 hover:bg-black text-white rounded-lg flex items-center justify-center transition-colors h-[38px]">
                    <Plus size={18} />
                  </button>
                </div>

                {newBC.lignes && newBC.lignes.length > 0 && (
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-left text-gray-600">
                      <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-4 py-3">Désignation</th>
                          <th className="px-4 py-3 text-center">Unité</th>
                          <th className="px-4 py-3 text-right">Qté</th>
                          <th className="px-4 py-3 text-right">P.U HT</th>
                          <th className="px-4 py-3 text-right">Total HT</th>
                          <th className="px-4 py-3 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {newBC.lignes.map(l => (
                          <tr key={l.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-900">{l.designation}</td>
                            <td className="px-4 py-3 text-center">{l.unite}</td>
                            <td className="px-4 py-3 text-right">{l.quantite}</td>
                            <td className="px-4 py-3 text-right">{formatCurrency(l.prixUnitaire)}</td>
                            <td className="px-4 py-3 text-right font-bold text-gray-900">{formatCurrency(l.quantite * l.prixUnitaire)}</td>
                            <td className="px-4 py-3 text-center">
                              <button onClick={() => removeLigneBC(l.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <X size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gray-50 font-bold text-gray-900 border-t border-gray-200">
                        <tr>
                          <td colSpan={4} className="px-4 py-3 text-right">Total HT :</td>
                          <td className="px-4 py-3 text-right">{formatCurrency(newBC.lignes.reduce((sum, l) => sum + (l.quantite * l.prixUnitaire), 0))}</td>
                          <td></td>
                        </tr>
                        <tr className="text-violet-700">
                          <td colSpan={4} className="px-4 py-3 text-right">TOTAL TTC (TVA 20%) :</td>
                          <td className="px-4 py-3 text-right">{formatCurrency(newBC.lignes.reduce((sum, l) => sum + (l.quantite * l.prixUnitaire), 0) * 1.2)}</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-100 bg-white flex justify-end gap-3 shrink-0">
              <button onClick={() => setShowBCModal(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Annuler</button>
              <button 
                onClick={handleCreateBC} 
                disabled={!newBC.fournisseurId || !(newBC.lignes?.length)}
                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold transition-colors shadow-sm flex items-center gap-2">
                <FileText size={16} /> Éditer le Bon de Commande
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchatsCommandesModule;
