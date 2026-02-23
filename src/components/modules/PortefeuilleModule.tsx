import React, { useState } from 'react';
import { 
  Building2, TrendingUp, ArrowRight, Search, Filter, Coins,
  Plus, X, Wallet, TrendingDown, DollarSign, Clock, MapPin
} from 'lucide-react';
import { mockMarkets } from '../../data/administrationData';
import { formatCurrency } from '../../utils/format';
import { usePersistentState } from '../../hooks/usePersistentState';

interface PortefeuilleModuleProps {
  onSelectMarket: (marketId: string) => void;
}

const PortefeuilleModule: React.FC<PortefeuilleModuleProps> = ({ onSelectMarket }) => {
  const [markets, setMarkets] = usePersistentState('app_markets', mockMarkets);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showNewMarketModal, setShowNewMarketModal] = useState(false);
  const [newMarketData, setNewMarketData] = useState({
    numMarche: '',
    objet: '',
    client: '',
    montantTTC: 0,
    ville: '',
    delaiMois: 12
  });

  // Simulation Entreprise BTP : Ajout de la notion de Dépenses et Marge
  const marketsWithMargin = markets.map(m => {
    // Calcul du montant engagé (CA réalisé) basé sur l'avancement financier
    const montantEngage = m.montantTTC * (m.avancementFinancier / 100);
    
    // On simule une marge moyenne de 20-30%
    const depenses = montantEngage * (0.7 + Math.random() * 0.1); 
    const marge = montantEngage - depenses;
    
    return {
      ...m,
      montantEngage, // Ajout explicite
      depensesRealisees: depenses,
      margeReelle: marge,
      margePourcentage: montantEngage > 0 ? (marge / montantEngage) * 100 : 0
    };
  });

  // KPIs Entreprise
  const caSigne = marketsWithMargin.reduce((acc, curr) => acc + curr.montantTTC, 0);
  const caRealise = marketsWithMargin.reduce((acc, curr) => acc + curr.montantEngage, 0); // Ce qu'on a facturé
  const depensesTotales = marketsWithMargin.reduce((acc, curr) => acc + curr.depensesRealisees, 0);
  const margeGlobale = caRealise - depensesTotales;
  const margeMoyenne = caRealise > 0 ? (margeGlobale / caRealise) * 100 : 0;

  const handleCreateMarket = () => {
    const newMarket = {
      id: `M${markets.length + 1}`,
      numMarche: newMarketData.numMarche,
      objet: newMarketData.objet,
      attributaire: "Notre Entreprise", // C'est nous l'attributaire maintenant
      montantTTC: Number(newMarketData.montantTTC),
      montantEngage: 0, // Rien facturé au début
      ville: newMarketData.ville,
      budgetLine: newMarketData.client, // On utilise ce champ pour le Client
      status: 'EN_COURS' as any,
      avancementPhysique: 0,
      avancementFinancier: 0,
      delaiMois: Number(newMarketData.delaiMois),
      dateOrdreService: new Date().toISOString(),
      cautionDefinitive: false,
      cautionAvance: false
    };

    setMarkets([newMarket, ...markets]);
    setShowNewMarketModal(false);
    setNewMarketData({
      numMarche: '',
      objet: '',
      client: '',
      montantTTC: 0,
      ville: '',
      delaiMois: 12
    });
  };




  const handleDeleteMarket = (marketId: string) => {
    setMarkets((prev) => prev.filter((market) => market.id !== marketId));
  };

  const openEditMarket = (marketId: string) => {
    const market = markets.find((m) => m.id === marketId);
    if (!market) return;
    setNewMarketData({
      numMarche: market.numMarche,
      objet: market.objet,
      client: market.budgetLine || '',
      montantTTC: market.montantTTC,
      ville: market.ville,
      delaiMois: market.delaiMois
    });
    setShowNewMarketModal(true);
  };

  const filteredMarkets = marketsWithMargin.filter(market => {
    const matchesSearch = 
      market.objet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      market.numMarche.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'ALL' || market.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EN_COURS': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'EN_ETUDE': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'EN_ARRET': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'RECEPTION_PROVISOIRE': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pilotage Activité BTP</h1>
          <p className="text-gray-500">Tableau de bord Direction Générale</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setShowNewMarketModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Chantier</span>
          </button>
        </div>
      </div>

      {/* KPI Cards - Vision Entreprise */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 p-6 rounded-xl shadow-lg text-white relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="text-blue-200 text-sm font-medium">CA Réalisé (Facturé)</span>
              <span className="text-3xl font-bold mt-2">{formatCurrency(caRealise)}</span>
            </div>
            <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
              <Wallet className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs font-medium text-blue-100 bg-white/10 w-fit px-2 py-1 rounded-full">
            <TrendingUp className="w-3 h-3 mr-1" />
            Sur {formatCurrency(caSigne)} signés
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="text-gray-500 text-sm font-medium">Dépenses Totales</span>
              <span className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(depensesTotales)}</span>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-500">
            Fournisseurs, Sous-traitants & MO
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="text-gray-500 text-sm font-medium">Marge Nette</span>
              <span className="text-3xl font-bold text-emerald-600 mt-2">{formatCurrency(margeGlobale)}</span>
            </div>
            <div className="bg-emerald-50 p-3 rounded-lg">
              <Coins className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-4 w-full bg-gray-100 rounded-full h-1.5">
            <div 
              className="bg-emerald-500 h-1.5 rounded-full" 
              style={{ width: `${margeMoyenne}%` }}
            ></div>
          </div>
          <div className="mt-1 text-xs text-emerald-600 font-medium">
            Rentabilité moyenne: {margeMoyenne.toFixed(1)}%
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="text-gray-500 text-sm font-medium">Chantiers Actifs</span>
              <span className="text-3xl font-bold text-gray-900 mt-2">
                {markets.filter(m => m.status === 'EN_COURS').length}
              </span>
            </div>
            <div className="bg-indigo-50 p-3 rounded-lg">
              <Building2 className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
                        <div className="mt-4 flex gap-2">
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded font-medium">
              Casa: 3
            </span>
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded font-medium">
              Rabat: 2
            </span>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <MapPin size={18} className="text-emerald-500" />
          <p className="text-xs font-semibold text-gray-500 uppercase">Projets recensés</p>
        </div>
        <p className="text-2xl font-black text-gray-900">{markets.length}</p>
        <p className="text-xs text-gray-400 mt-1">Total portefeuille</p>
      </div>

      {/* Market List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
        <div className="p-5 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-gray-800">Suivi des Chantiers</h2>
          
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Rechercher un chantier..." 
                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select 
                className="pl-9 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white cursor-pointer"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">Tous les statuts</option>
                <option value="EN_COURS">En Production</option>
                <option value="EN_ARRET">À l'arrêt</option>
                <option value="RECEPTION_PROVISOIRE">Livrés</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Projet / Chantier</th>
                <th className="px-6 py-4 text-right">Contrat (TTC)</th>
                <th className="px-6 py-4 text-right">CA Réalisé</th>
                <th className="px-6 py-4 text-right">Dépenses</th>
                <th className="px-6 py-4 text-right">Marge Est.</th>
                <th className="px-6 py-4 text-center">Avancement</th>
                <th className="px-6 py-4 text-center">Statut</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMarkets.map((market) => (
                <tr 
                  key={market.id} 
                  className="hover:bg-blue-50/30 group transition-colors cursor-pointer"
                  onClick={() => onSelectMarket(market.id)}
                >
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900">{market.objet}</span>
                      <span className="text-xs text-gray-500 mt-1 flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {market.ville} • {market.numMarche}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-600">
                    {formatCurrency(market.montantTTC)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-blue-700">
                    {formatCurrency(market.montantEngage)}
                  </td>
                  <td className="px-6 py-4 text-right text-red-600">
                    {formatCurrency(market.depensesRealisees)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-bold text-emerald-600">{formatCurrency(market.margeReelle)}</div>
                    <div className="text-xs text-emerald-600/70">{market.margePourcentage.toFixed(1)}%</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 max-w-[100px] mx-auto">
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${market.avancementPhysique}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-bold text-gray-700">{market.avancementPhysique}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(market.status)}`}>
                      {market.status === 'EN_COURS' ? 'En Production' : 
                       market.status === 'EN_ARRET' ? 'À l\'arrêt' : 
                       market.status === 'RECEPTION_PROVISOIRE' ? 'Livré' : market.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); openEditMarket(market.id); }}
                        className="inline-flex items-center px-3 py-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg text-sm font-medium transition-colors"
                      >
                        Modifier
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteMarket(market.id); }}
                        className="inline-flex items-center px-3 py-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
                      >
                        Supprimer
                      </button>
                      <button 
                        className="inline-flex items-center px-3 py-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg text-sm font-medium transition-colors"
                      >
                        Pilotage
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showNewMarketModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Ouvrir un Nouveau Chantier</h2>
              <button 
                onClick={() => setShowNewMarketModal(false)}
                className="text-gray-400 hover:text-gray-500 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom du Projet</label>
                <input 
                  type="text" 
                  value={newMarketData.objet}
                  onChange={(e) => setNewMarketData({...newMarketData, objet: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Ex: Résidence Les Jardins de Rabat"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Numéro Marché</label>
                <input 
                  type="text" 
                  value={newMarketData.numMarche}
                  onChange={(e) => setNewMarketData({...newMarketData, numMarche: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Ex: 45/2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
                <input 
                  type="text" 
                  value={newMarketData.ville}
                  onChange={(e) => setNewMarketData({...newMarketData, ville: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Ex: Rabat"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Client (Maître d'Ouvrage)</label>
                <input 
                  type="text" 
                  value={newMarketData.client}
                  onChange={(e) => setNewMarketData({...newMarketData, client: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Ex: CGI, Al Omrane..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Montant Contrat TTC</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input 
                    type="number" 
                    value={newMarketData.montantTTC}
                    onChange={(e) => setNewMarketData({...newMarketData, montantTTC: Number(e.target.value)})}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Délai (Mois)</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input 
                    type="number" 
                    value={newMarketData.delaiMois}
                    onChange={(e) => setNewMarketData({...newMarketData, delaiMois: Number(e.target.value)})}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="12"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3">
              <button 
                onClick={() => setShowNewMarketModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={handleCreateMarket}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors"
              >
                <Building2 className="w-4 h-4" />
                <span>Ouvrir le Chantier</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortefeuilleModule;