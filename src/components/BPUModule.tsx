import { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, Package, ChevronDown, Download, Plus, X, Save, Trash2, Edit3, Eye, FileUp } from 'lucide-react';
import { bpuItems as initialBpuItems } from '../data/mockData';
import { formatNumber } from '../utils/format';
import { cn } from '../utils/cn';
import type { BPUItem } from '../types';
import * as XLSX from 'xlsx';

type SortField = 'code' | 'designation' | 'prixUnitaire' | 'montantEstimatif';
type SortDir = 'asc' | 'desc';

interface BPUModuleProps {
  readOnly?: boolean;
}

export function BPUModule({ readOnly = false }: BPUModuleProps) {
  const [bpuItems, setBpuItems] = useState<BPUItem[]>(initialBpuItems);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('code');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);

  // New article form state
  const [newArticle, setNewArticle] = useState({
    code: '', designation: '', unite: 'm³', prixUnitaire: 0, quantiteEstimative: 0, categorie: 'Terrassement', sousCategorie: ''
  });

  const categories = useMemo(() => [...new Set(bpuItems.map(i => i.categorie))], [bpuItems]);

  const filtered = useMemo(() => {
    let items = [...bpuItems];
    if (search) {
      const s = search.toLowerCase();
      items = items.filter(i =>
        i.code.toLowerCase().includes(s) ||
        i.designation.toLowerCase().includes(s) ||
        i.categorie.toLowerCase().includes(s)
      );
    }
    if (categoryFilter !== 'all') {
      items = items.filter(i => i.categorie === categoryFilter);
    }
    items.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortDir === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });
    return items;
  }, [search, categoryFilter, sortField, sortDir, bpuItems]);

  const totalMontant = filtered.reduce((s, i) => s + i.montantEstimatif, 0);
  const totalTVA = totalMontant * 0.20;
  const totalTTC = totalMontant * 1.20;

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const catSummary = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    bpuItems.forEach(item => {
      if (!map[item.categorie]) map[item.categorie] = { count: 0, total: 0 };
      map[item.categorie].count++;
      map[item.categorie].total += item.montantEstimatif;
    });
    return Object.entries(map).map(([name, data]) => ({ name, ...data }));
  }, [bpuItems]);

  const handleAddArticle = () => {
    const montant = newArticle.prixUnitaire * newArticle.quantiteEstimative;
    const newItem: BPUItem = {
      id: `B${String(bpuItems.length + 1).padStart(3, '0')}`,
      code: newArticle.code,
      designation: newArticle.designation,
      unite: newArticle.unite,
      prixUnitaire: newArticle.prixUnitaire,
      quantiteEstimative: newArticle.quantiteEstimative,
      montantEstimatif: montant,
      categorie: newArticle.categorie,
      sousCategorie: newArticle.sousCategorie || undefined,
    };
    setBpuItems([...bpuItems, newItem]);
    setShowAddModal(false);
    setNewArticle({ code: '', designation: '', unite: 'm³', prixUnitaire: 0, quantiteEstimative: 0, categorie: 'Terrassement', sousCategorie: '' });
  };

  const handleDeleteArticle = (id: string) => {
    setBpuItems(bpuItems.filter(item => item.id !== id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);

      const importedItems: BPUItem[] = data.map((row: any, index: number) => ({
        id: `IMP-${Date.now()}-${index}`,
        code: row.Code || row.code || '',
        designation: row.Designation || row.designation || row.Libelle || '',
        unite: row.Unite || row.unite || 'U',
        quantiteEstimative: Number(row.Quantite || row.quantite || row.Qte || 0),
        prixUnitaire: Number(row.Prix || row.prix || row.PU || 0),
        montantEstimatif: Number(row.Quantite || row.quantite || row.Qte || 0) * Number(row.Prix || row.prix || row.PU || 0),
        categorie: 'Importé',
        sousCategorie: ''
      })).filter((item: BPUItem) => item.code && item.designation);

      setBpuItems([...bpuItems, ...importedItems]);
    };
    reader.readAsBinaryString(file);
  };

  const detailItem = showDetailModal ? bpuItems.find(i => i.id === showDetailModal) : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Bordereau des Prix Unitaires</h2>
          <p className="text-sm text-gray-500 mt-1">Gestion des articles et prix du marché — TVA 20%</p>
        </div>
        {!readOnly && (
          <div className="flex gap-2">
            <button
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700 text-sm font-medium shadow-sm shadow-green-200"
            >
              <Download size={16} />
              Importer Excel
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
            >
              <Plus size={16} />
              Ajouter Article
            </button>
          </div>
        )}
      </div>

      {/* Import Excel Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Importer un BPU (Excel)</h3>
              <button onClick={() => setShowImportModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
                <p className="font-semibold">Format attendu (Excel ou CSV)</p>
                <ul className="mt-2 list-disc list-inside text-xs text-blue-600 space-y-1">
                  <li>Code</li>
                  <li>Designation (ou Libelle)</li>
                  <li>Unite</li>
                  <li>Quantite (ou Qte)</li>
                  <li>Prix (ou PU)</li>
                </ul>
                <p className="text-[11px] text-blue-500 mt-2">
                  CSV accepté : séparateur "," ou ";" • Exemple d'en-tête : Code,Designation,Unite,Quantite,Prix
                </p>
              </div>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:bg-gray-50 transition">
                <FileUp size={28} className="text-gray-400 mb-2" />
                <span className="text-sm font-semibold text-gray-700">Cliquez pour sélectionner le fichier</span>
                <span className="text-xs text-gray-400 mt-1">.xlsx / .xls / .csv</span>
                <input type="file" accept=".xlsx, .xls, .csv" onChange={(e) => { handleFileUpload(e); setShowImportModal(false); }} className="hidden" />
              </label>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button onClick={() => setShowImportModal(false)} className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-sm font-medium">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Article Modal */}
      {showAddModal && (
        <div className="bg-white rounded-2xl border-2 border-violet-200 shadow-xl p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Plus size={16} className="text-violet-500" /> Nouvel Article BPU
            </h3>
            <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
              <X size={16} className="text-gray-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Code Article</label>
              <input
                type="text" placeholder="Ex: 13.01"
                value={newArticle.code}
                onChange={(e) => setNewArticle({ ...newArticle, code: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Désignation</label>
              <input
                type="text" placeholder="Ex: Béton armé pour..."
                value={newArticle.designation}
                onChange={(e) => setNewArticle({ ...newArticle, designation: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Catégorie</label>
              <select
                value={newArticle.categorie}
                onChange={(e) => setNewArticle({ ...newArticle, categorie: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                <option value="Autre">Autre</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Unité</label>
              <select
                value={newArticle.unite}
                onChange={(e) => setNewArticle({ ...newArticle, unite: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              >
                <option value="m³">m³</option>
                <option value="m²">m²</option>
                <option value="ml">ml</option>
                <option value="U">U</option>
                <option value="Fft">Fft</option>
                <option value="kg">kg</option>
                <option value="T">T</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Sous-catégorie</label>
              <input
                type="text" placeholder="Optionnel"
                value={newArticle.sousCategorie}
                onChange={(e) => setNewArticle({ ...newArticle, sousCategorie: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Prix Unitaire (DH)</label>
              <input
                type="number" placeholder="0"
                value={newArticle.prixUnitaire || ''}
                onChange={(e) => setNewArticle({ ...newArticle, prixUnitaire: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Quantité Estimative</label>
              <input
                type="number" placeholder="0"
                value={newArticle.quantiteEstimative || ''}
                onChange={(e) => setNewArticle({ ...newArticle, quantiteEstimative: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase">Montant Estimatif</label>
              <div className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm font-bold text-violet-700">
                {formatNumber(newArticle.prixUnitaire * newArticle.quantiteEstimative)} DH
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-5">
            <button
              onClick={handleAddArticle}
              disabled={!newArticle.code || !newArticle.designation}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-violet-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={14} /> Ajouter l'Article
            </button>
            <button onClick={() => setShowAddModal(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200">
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowDetailModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 text-lg">Détail Article</h3>
              <button onClick={() => setShowDetailModal(null)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <span className="font-mono text-sm font-bold text-violet-600 bg-violet-50 px-3 py-1 rounded-lg">{detailItem.code}</span>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">{detailItem.unite}</span>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">{detailItem.categorie}</span>
              </div>
              <p className="text-sm text-gray-800 font-medium leading-relaxed">{detailItem.designation}</p>
              {detailItem.sousCategorie && (
                <p className="text-xs text-gray-400">Sous-catégorie: {detailItem.sousCategorie}</p>
              )}
              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">P.U.</p>
                  <p className="text-sm font-bold text-gray-900">{formatNumber(detailItem.prixUnitaire)} DH</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Quantité</p>
                  <p className="text-sm font-bold text-gray-900">{formatNumber(detailItem.quantiteEstimative)}</p>
                </div>
                <div className="bg-violet-50 rounded-xl p-3 text-center border border-violet-100">
                  <p className="text-[10px] text-violet-500 uppercase font-semibold">Montant</p>
                  <p className="text-sm font-black text-violet-700">{formatNumber(detailItem.montantEstimatif)} DH</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {catSummary.slice(0, 6).map((cat, i) => (
          <button
            key={i}
            onClick={() => setCategoryFilter(categoryFilter === cat.name ? 'all' : cat.name)}
            className={cn(
              'bg-white rounded-xl p-3 border text-left transition-all hover:shadow-md',
              categoryFilter === cat.name ? 'border-violet-300 ring-2 ring-violet-100' : 'border-gray-100'
            )}
          >
            <p className="text-lg font-bold text-gray-900">{cat.count}</p>
            <p className="text-xs text-gray-500 truncate">{cat.name}</p>
            <p className="text-[10px] text-violet-600 font-semibold mt-1">{formatNumber(cat.total)} DH</p>
          </button>
        ))}
      </div>

      {/* Stats bar */}
      <div className="flex flex-wrap gap-3">
        <div className="bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2 rounded-xl shadow-md shadow-violet-200 flex items-center gap-2">
          <Package size={18} />
          <span className="font-semibold text-sm">{filtered.length} articles</span>
        </div>
        <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
          <span className="text-gray-500">Total HT:</span>
          <span className="font-bold text-violet-700">{formatNumber(totalMontant)} DH</span>
        </div>
        <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
          <span className="text-gray-500">Total TVA (20%):</span>
          <span className="font-bold text-violet-700">{formatNumber(totalTVA)} DH</span>
        </div>
        <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
          <span className="text-gray-500">Total TTC:</span>
          <span className="font-bold text-violet-700">{formatNumber(totalTTC)} DH</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par code, désignation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 appearance-none bg-white min-w-[180px] transition-all"
            >
              <option value="all">Toutes catégories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-50/50 border-b border-gray-100">
                {[
                  { field: 'code' as SortField, label: 'Code', align: 'left' },
                  { field: 'designation' as SortField, label: 'Désignation', align: 'left' },
                  { field: null, label: 'Catégorie', align: 'left' },
                  { field: null, label: 'Unité', align: 'center' },
                  { field: 'prixUnitaire' as SortField, label: 'P.U. (DH)', align: 'right' },
                  { field: null, label: 'Qté Estim.', align: 'right' },
                  { field: 'montantEstimatif' as SortField, label: 'Montant HT', align: 'right' },
                  { field: null, label: 'Montant TVA', align: 'right' },
                  { field: null, label: 'Montant TTC', align: 'right' },
                  { field: null, label: 'Actions', align: 'center' },
                ].map((col, ci) => (
                  <th
                    key={ci}
                    className={cn(
                      'py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap',
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                      col.field && 'cursor-pointer hover:text-violet-600 select-none'
                    )}
                    onClick={() => col.field && handleSort(col.field)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.field && <ArrowUpDown size={12} className={sortField === col.field ? 'text-violet-600' : 'text-gray-300'} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => (
                <tr
                  key={item.id}
                  className={cn(
                    'border-b border-gray-50 hover:bg-violet-50/30 transition-colors',
                    editingId === item.id && 'bg-violet-50'
                  )}
                  style={{ animationDelay: `${idx * 20}ms` }}
                >
                  <td className="py-3 px-4">
                    <span className="font-mono font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md text-xs">{item.code}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-800 font-medium max-w-xs">{item.designation}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600">{item.categorie}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{item.unite}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(item.prixUnitaire)}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{formatNumber(item.quantiteEstimative)}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">{formatNumber(item.montantEstimatif)}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{formatNumber(item.montantEstimatif * 0.20)}</td>
                  <td className="py-3 px-4 text-right font-bold text-blue-600">{formatNumber(item.montantEstimatif * 1.20)}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setShowDetailModal(item.id)}
                        className="p-1.5 hover:bg-violet-50 rounded-lg transition-colors text-violet-500"
                        title="Voir détail"
                      >
                        <Eye size={14} />
                      </button>
                      {!readOnly && (
                        <>
                          <button
                            onClick={() => setEditingId(editingId === item.id ? null : item.id)}
                            className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500"
                            title="Modifier"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteArticle(item.id)}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400"
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-violet-50 to-blue-50 border-t-2 border-violet-200">
                <td colSpan={6} className="py-4 px-4 text-right font-bold text-gray-700 uppercase text-xs tracking-wider">
                  Total Montant Estimatif
                </td>
                <td className="py-4 px-4 text-right font-black text-lg text-gray-900">
                  {formatNumber(totalMontant)} DH
                </td>
                <td className="py-4 px-4 text-right font-black text-lg text-gray-600">
                  {formatNumber(totalTVA)} DH
                </td>
                <td className="py-4 px-4 text-right font-black text-lg text-violet-700">
                  {formatNumber(totalTTC)} DH
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
