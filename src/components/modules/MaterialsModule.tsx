import { useMemo, useState } from 'react';
import { Package, Search, Plus, ArrowDown, ArrowUp, Warehouse, Truck, X, AlertTriangle, Edit3, Trash2 } from 'lucide-react';
import { formatCurrency, formatNumber, formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

type MaterialCategory = 'Béton' | 'Acier' | 'Ciment' | 'Granulats' | 'Bois' | 'Électricité' | 'Plomberie' | 'Autre';

type StockStatus = 'ok' | 'low' | 'out';

type MovementType = 'entree' | 'sortie';

interface MaterialItem {
  id: string;
  reference: string;
  designation: string;
  unite: string;
  categorie: MaterialCategory;
  stockActuel: number;
  stockMini: number;
  prixUnitaire: number;
  fournisseur: string;
  emplacement: string;
}

interface MaterialMovement {
  id: string;
  date: string;
  type: MovementType;
  materialId: string;
  quantite: number;
  origine: string;
  destination: string;
  responsable: string;
}

const initialMaterials: MaterialItem[] = [
  {
    id: 'MAT-001',
    reference: 'MAT-BET-001',
    designation: 'Béton prêt B25',
    unite: 'm³',
    categorie: 'Béton',
    stockActuel: 120,
    stockMini: 30,
    prixUnitaire: 850,
    fournisseur: 'LAFARGE HOLCIM',
    emplacement: 'Zone Stockage A'
  },
  {
    id: 'MAT-002',
    reference: 'MAT-ACI-012',
    designation: 'Acier HA 12mm',
    unite: 'T',
    categorie: 'Acier',
    stockActuel: 18.5,
    stockMini: 5,
    prixUnitaire: 8200,
    fournisseur: 'SONASID',
    emplacement: 'Dépôt Métal'
  },
  {
    id: 'MAT-003',
    reference: 'MAT-CIM-050',
    designation: 'Ciment CPJ 45 - 50kg',
    unite: 'Sac',
    categorie: 'Ciment',
    stockActuel: 420,
    stockMini: 150,
    prixUnitaire: 58,
    fournisseur: 'Ciments du Maroc',
    emplacement: 'Magasin Central'
  },
  {
    id: 'MAT-004',
    reference: 'MAT-GRA-020',
    designation: 'Gravier 20/40',
    unite: 'm³',
    categorie: 'Granulats',
    stockActuel: 90,
    stockMini: 40,
    prixUnitaire: 140,
    fournisseur: 'Carrière Atlas',
    emplacement: 'Zone Stockage B'
  }
];

const initialMovements: MaterialMovement[] = [
  {
    id: 'MOV-001',
    date: '2024-03-05',
    type: 'entree',
    materialId: 'MAT-001',
    quantite: 40,
    origine: 'Centrale béton',
    destination: 'Zone Stockage A',
    responsable: 'Chef Magasin'
  },
  {
    id: 'MOV-002',
    date: '2024-03-06',
    type: 'sortie',
    materialId: 'MAT-002',
    quantite: 3.5,
    origine: 'Dépôt Métal',
    destination: 'Chantier Bloc A',
    responsable: 'Chef Chantier'
  },
  {
    id: 'MOV-003',
    date: '2024-03-08',
    type: 'sortie',
    materialId: 'MAT-003',
    quantite: 120,
    origine: 'Magasin Central',
    destination: 'Chantier Bloc B',
    responsable: 'Magasinier'
  }
];

const categories: MaterialCategory[] = ['Béton', 'Acier', 'Ciment', 'Granulats', 'Bois', 'Électricité', 'Plomberie', 'Autre'];

const getStockStatus = (item: MaterialItem): StockStatus => {
  if (item.stockActuel <= 0) return 'out';
  if (item.stockActuel <= item.stockMini) return 'low';
  return 'ok';
};

const stockBadge = (status: StockStatus) => {
  switch (status) {
    case 'out':
      return 'bg-red-50 text-red-600';
    case 'low':
      return 'bg-amber-50 text-amber-600';
    default:
      return 'bg-green-50 text-green-600';
  }
};

export default function MaterialsModule() {
  const [materials, setMaterials] = useState<MaterialItem[]>(initialMaterials);
  const [movements] = useState<MaterialMovement[]>(initialMovements);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MaterialCategory | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [newMaterial, setNewMaterial] = useState({
    reference: '',
    designation: '',
    unite: 'U',
    categorie: 'Autre' as MaterialCategory,
    stockActuel: 0,
    stockMini: 0,
    prixUnitaire: 0,
    fournisseur: '',
    emplacement: ''
  });

  const filteredMaterials = useMemo(() => {
    return materials.filter((mat) => {
      const matchesSearch = `${mat.designation} ${mat.reference}`.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || mat.categorie === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [materials, search, categoryFilter]);

  const totals = useMemo(() => {
    const valeurStock = materials.reduce((sum, item) => sum + item.stockActuel * item.prixUnitaire, 0);
    const lowStock = materials.filter((m) => getStockStatus(m) === 'low').length;
    const outStock = materials.filter((m) => getStockStatus(m) === 'out').length;
    return { valeurStock, lowStock, outStock };
  }, [materials]);

  const resetMaterialForm = () => {
    setNewMaterial({
      reference: '',
      designation: '',
      unite: 'U',
      categorie: 'Autre',
      stockActuel: 0,
      stockMini: 0,
      prixUnitaire: 0,
      fournisseur: '',
      emplacement: ''
    });
    setEditingMaterialId(null);
  };

  const handleCreateMaterial = () => {
    if (!newMaterial.reference || !newMaterial.designation) return;
    const created: MaterialItem = {
      id: `MAT-${Date.now()}`,
      reference: newMaterial.reference,
      designation: newMaterial.designation,
      unite: newMaterial.unite,
      categorie: newMaterial.categorie,
      stockActuel: Number(newMaterial.stockActuel),
      stockMini: Number(newMaterial.stockMini),
      prixUnitaire: Number(newMaterial.prixUnitaire),
      fournisseur: newMaterial.fournisseur,
      emplacement: newMaterial.emplacement
    };
    setMaterials((prev) => [created, ...prev]);
    setShowModal(false);
    resetMaterialForm();
  };

  const handleUpdateMaterial = () => {
    if (!editingMaterialId) return;
    if (!newMaterial.reference || !newMaterial.designation) return;
    setMaterials((prev) =>
      prev.map((item) =>
        item.id === editingMaterialId
          ? {
              ...item,
              reference: newMaterial.reference,
              designation: newMaterial.designation,
              unite: newMaterial.unite,
              categorie: newMaterial.categorie,
              stockActuel: Number(newMaterial.stockActuel),
              stockMini: Number(newMaterial.stockMini),
              prixUnitaire: Number(newMaterial.prixUnitaire),
              fournisseur: newMaterial.fournisseur,
              emplacement: newMaterial.emplacement
            }
          : item
      )
    );
    setShowModal(false);
    resetMaterialForm();
  };

  const handleEditMaterial = (item: MaterialItem) => {
    setEditingMaterialId(item.id);
    setNewMaterial({
      reference: item.reference,
      designation: item.designation,
      unite: item.unite,
      categorie: item.categorie,
      stockActuel: item.stockActuel,
      stockMini: item.stockMini,
      prixUnitaire: item.prixUnitaire,
      fournisseur: item.fournisseur,
      emplacement: item.emplacement
    });
    setShowModal(true);
  };

  const handleDeleteMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Matériaux</h2>
          <p className="text-sm text-gray-500 mt-1">Stocks, mouvements et valorisation des matériaux</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
        >
          <Plus size={16} />
          Nouveau Matériau
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Warehouse size={16} className="text-blue-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Valeur de stock</p>
          </div>
          <p className="text-2xl font-black text-blue-600">{formatCurrency(totals.valeurStock)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Stock critique</p>
          </div>
          <p className="text-2xl font-black text-amber-600">{totals.lowStock}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Package size={16} className="text-red-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Ruptures</p>
          </div>
          <p className="text-2xl font-black text-red-600">{totals.outStock}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un matériau..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as MaterialCategory | 'all')}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="all">Toutes catégories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Package size={16} className="text-violet-500" />
              Inventaire des Matériaux
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Réf</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Unité</th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Stock</th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">P.U</th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Valeur</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaterials.map((mat) => {
                  const status = getStockStatus(mat);
                  return (
                    <tr key={mat.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                          {mat.reference}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-800 font-medium">{mat.designation}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {mat.unite}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(mat.stockActuel)}</td>
                      <td className="py-3 px-4 text-right text-gray-600">{formatNumber(mat.prixUnitaire)}</td>
                      <td className="py-3 px-4 text-right font-bold text-gray-900">
                        {formatCurrency(mat.stockActuel * mat.prixUnitaire)}
                      </td>
                                          <td className="py-3 px-4 text-center">
                      <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', stockBadge(status))}>
                        {status === 'ok' ? 'OK' : status === 'low' ? 'Bas' : 'Rupture'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEditMaterial(mat)}
                          className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteMaterial(mat.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Truck size={16} className="text-violet-500" />
              Mouvements récents
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {movements.map((movement) => {
              const mat = materials.find((m) => m.id === movement.materialId);
              return (
                <div key={movement.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{mat?.designation || 'Matériau'}</p>
                      <p className="text-xs text-gray-500">{formatDate(movement.date)} • {movement.responsable}</p>
                    </div>
                    <span className={cn(
                      'text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1',
                      movement.type === 'entree' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                    )}>
                      {movement.type === 'entree' ? <ArrowDown size={12} /> : <ArrowUp size={12} />}
                      {movement.type === 'entree' ? 'Entrée' : 'Sortie'}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    <span className="font-semibold text-gray-700">{formatNumber(movement.quantite)}</span> {mat?.unite} • {movement.origine} → {movement.destination}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">{editingMaterialId ? 'Modifier matériau' : 'Nouveau matériau'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Référence</label>
                <input
                  type="text"
                  value={newMaterial.reference}
                  onChange={(e) => setNewMaterial({ ...newMaterial, reference: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  placeholder="Ex: MAT-ACI-012"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Désignation</label>
                <input
                  type="text"
                  value={newMaterial.designation}
                  onChange={(e) => setNewMaterial({ ...newMaterial, designation: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Unité</label>
                  <input
                    type="text"
                    value={newMaterial.unite}
                    onChange={(e) => setNewMaterial({ ...newMaterial, unite: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Catégorie</label>
                  <select
                    value={newMaterial.categorie}
                    onChange={(e) => setNewMaterial({ ...newMaterial, categorie: e.target.value as MaterialCategory })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Stock actuel</label>
                  <input
                    type="number"
                    value={newMaterial.stockActuel}
                    onChange={(e) => setNewMaterial({ ...newMaterial, stockActuel: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Stock mini</label>
                  <input
                    type="number"
                    value={newMaterial.stockMini}
                    onChange={(e) => setNewMaterial({ ...newMaterial, stockMini: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Prix unitaire (DH)</label>
                <input
                  type="number"
                  value={newMaterial.prixUnitaire}
                  onChange={(e) => setNewMaterial({ ...newMaterial, prixUnitaire: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Fournisseur</label>
                <input
                  type="text"
                  value={newMaterial.fournisseur}
                  onChange={(e) => setNewMaterial({ ...newMaterial, fournisseur: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Emplacement</label>
                <input
                  type="text"
                  value={newMaterial.emplacement}
                  onChange={(e) => setNewMaterial({ ...newMaterial, emplacement: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetMaterialForm();
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600"
                >
                  Annuler
                </button>
                <button
                  onClick={editingMaterialId ? handleUpdateMaterial : handleCreateMaterial}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                >
                  {editingMaterialId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
