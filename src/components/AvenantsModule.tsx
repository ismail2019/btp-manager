import { useState } from 'react';
import { FileSignature, Plus, ChevronRight, TrendingUp, TrendingDown, Check, Clock, FileText, Edit3, Trash2, Save, X } from 'lucide-react';
import { avenants as initialAvenants, currentProject } from '../data/mockData';
import { formatNumber, formatDate, formatCurrency } from '../utils/format';
import { cn } from '../utils/cn';
import type { Avenant } from '../types';

type AvenantStatus = Avenant['status'];

const emptyForm = {
  numero: 1,
  date: new Date().toISOString().split('T')[0],
  objet: '',
  montantHT: 0,
  status: 'brouillon' as AvenantStatus
};

export function AvenantsModule() {
  const [avenants, setAvenants] = useState<Avenant[]>(initialAvenants);
  const [selectedAvenant, setSelectedAvenant] = useState<string>(avenants[0]?.id || '');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const current = avenants.find(a => a.id === selectedAvenant);

  const totalAvenants = avenants.reduce((s, a) => s + a.montantHT, 0);
  const montantRevise = currentProject.montantInitialHT + totalAvenants;
  const pourcentageAugmentation = ((totalAvenants / currentProject.montantInitialHT) * 100);

  const getStatusBadge = (status: AvenantStatus) => {
    switch (status) {
      case 'approuve': return 'bg-green-50 text-green-600';
      case 'valide': return 'bg-blue-50 text-blue-600';
      default: return 'bg-amber-50 text-amber-600';
    }
  };

  const getStatusIcon = (status: AvenantStatus) => {
    switch (status) {
      case 'approuve': return <Check size={14} className="text-green-500" />;
      case 'valide': return <Clock size={14} className="text-blue-500" />;
      default: return <FileText size={14} className="text-amber-500" />;
    }
  };

  const getStatusLabel = (status: AvenantStatus) => {
    switch (status) {
      case 'approuve': return 'Approuvé';
      case 'valide': return 'Validé';
      default: return 'Brouillon';
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, numero: avenants.length + 1 });
    setShowModal(true);
  };

  const openEdit = (avenant: Avenant) => {
    setEditingId(avenant.id);
    setForm({
      numero: avenant.numero,
      date: avenant.date,
      objet: avenant.objet,
      montantHT: avenant.montantHT,
      status: avenant.status
    });
    setShowModal(true);
  };

  const saveAvenant = () => {
    if (!form.objet.trim()) return;
    if (editingId) {
      setAvenants((prev) => prev.map((a) => (a.id === editingId ? { ...a, ...form } : a)));
      setSelectedAvenant(editingId);
    } else {
      const created: Avenant = {
        id: `AV-${Date.now()}`,
        numero: form.numero,
        date: form.date,
        objet: form.objet,
        montantHT: form.montantHT,
        status: form.status,
        articles: []
      };
      setAvenants((prev) => [created, ...prev]);
      setSelectedAvenant(created.id);
    }
    setShowModal(false);
  };

  const deleteAvenant = (id: string) => {
    setAvenants((prev) => prev.filter((a) => a.id !== id));
    if (selectedAvenant === id) {
      setSelectedAvenant(avenants.find((a) => a.id !== id)?.id || '');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Avenants au Marché</h2>
          <p className="text-sm text-gray-500 mt-1">Gestion des modifications contractuelles — {currentProject.numeroMarche}</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md shadow-violet-200 hover:shadow-lg transition-all text-sm font-semibold"
        >
          <Plus size={18} />
          Nouvel Avenant
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Montant Initial HT</p>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(currentProject.montantInitialHT)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total Avenants</p>
          <p className="text-xl font-bold text-amber-600">+{formatCurrency(totalAvenants)}</p>
          <p className="text-xs text-amber-500 mt-1">+{pourcentageAugmentation.toFixed(1)}% du marché</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Montant Révisé HT</p>
          <p className="text-xl font-bold text-violet-700">{formatCurrency(montantRevise)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Nombre d'Avenants</p>
          <p className="text-3xl font-bold text-gray-900">{avenants.length}</p>
          <p className="text-xs text-gray-400 mt-1">{avenants.filter(a => a.status === 'approuve').length} approuvés</p>
        </div>
      </div>

      {pourcentageAugmentation > 10 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <TrendingUp size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-amber-800">Attention — Seuil réglementaire</p>
            <p className="text-xs text-amber-600 mt-0.5">
              Les avenants représentent {pourcentageAugmentation.toFixed(1)}% du marché initial. 
              Au Maroc, le total des avenants ne doit pas dépasser 10% du montant initial (Art. 52 du décret marchés publics).
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3">
              <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                <FileSignature size={16} />
                Liste des Avenants
              </h3>
            </div>
            <div className="divide-y divide-gray-50">
              {avenants.map((av) => (
                <div key={av.id} className={cn('p-4 hover:bg-gray-50 transition-colors', selectedAvenant === av.id && 'bg-violet-50 border-l-4 border-l-violet-500')}>
                  <button onClick={() => setSelectedAvenant(av.id)} className="w-full text-left">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(av.status)}
                        <span className="font-semibold text-sm text-gray-900">Avenant N° {av.numero}</span>
                      </div>
                      <ChevronRight size={14} className="text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500 truncate">{av.objet}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-violet-600">+{formatNumber(av.montantHT)} DH</span>
                      <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', getStatusBadge(av.status))}>
                        {getStatusLabel(av.status)}
                      </span>
                    </div>
                  </button>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => openEdit(av)} className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600">
                      <Edit3 size={12} className="inline" /> Modifier
                    </button>
                    <button onClick={() => deleteAvenant(av.id)} className="text-[10px] font-semibold px-2 py-1 rounded-full bg-red-50 text-red-600">
                      <Trash2 size={12} className="inline" /> Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-2">
          {current ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Avenant N° {current.numero}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(current.date)}</p>
                  </div>
                  <span className={cn('text-xs font-semibold px-3 py-1 rounded-full', getStatusBadge(current.status))}>
                    {getStatusLabel(current.status)}
                  </span>
                </div>
                <div className="mt-3 bg-violet-50 rounded-xl p-3 border border-violet-100">
                  <p className="text-xs text-gray-500 font-medium mb-0.5">Objet</p>
                  <p className="text-sm text-gray-800">{current.objet}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                      <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Unité</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">P.U.</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté Init.</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté Nouv.</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Écart</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {current.articles.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-sm text-gray-500">Aucun article dans cet avenant.</td>
                      </tr>
                    )}
                    {current.articles.map((art, idx) => (
                      <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">{art.code}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-800 font-medium">{art.designation}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{art.unite}</span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-700">{formatNumber(art.prixUnitaire)}</td>
                        <td className="py-3 px-4 text-right text-gray-500">{formatNumber(art.quantiteInitiale)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(art.quantiteNouvelle)}</td>
                        <td className="py-3 px-4 text-right">
                          <span className={cn('inline-flex items-center gap-0.5 font-semibold text-xs', art.ecart > 0 ? 'text-amber-600' : 'text-green-600')}>
                            {art.ecart > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {art.ecart > 0 ? '+' : ''}{formatNumber(art.ecart)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">
                          {formatNumber(art.ecart * art.prixUnitaire)} DH
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gradient-to-r from-violet-50 to-blue-50 border-t-2 border-violet-200">
                      <td colSpan={7} className="py-4 px-4 text-right font-bold text-gray-700 uppercase text-xs tracking-wider">
                        Total Avenant HT
                      </td>
                      <td className="py-4 px-4 text-right font-black text-lg text-violet-700">
                        +{formatNumber(current.montantHT)} DH
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center h-96">
              <div className="text-center">
                <FileSignature size={48} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Sélectionnez un avenant</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">{editingId ? 'Modifier l\'avenant' : 'Nouvel avenant'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Numéro</label>
                  <input
                    type="number"
                    value={form.numero}
                    onChange={(e) => setForm({ ...form, numero: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Objet</label>
                <textarea
                  value={form.objet}
                  onChange={(e) => setForm({ ...form, objet: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Montant HT (DH)</label>
                  <input
                    type="number"
                    value={form.montantHT}
                    onChange={(e) => setForm({ ...form, montantHT: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Statut</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as AvenantStatus })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="brouillon">Brouillon</option>
                    <option value="valide">Validé</option>
                    <option value="approuve">Approuvé</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">Annuler</button>
                <button onClick={saveAvenant} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  <Save size={14} className="inline-block mr-2" /> Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
