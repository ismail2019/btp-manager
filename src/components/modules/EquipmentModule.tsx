import { useMemo, useState } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  ClipboardList,
  Truck,
  AlertTriangle,
  Fuel,
  X,
  Edit3,
  Trash2
} from 'lucide-react';
import { formatCurrency, formatDate, formatNumber } from '../../utils/format';
import { cn } from '../../utils/cn';

type EquipmentType = 'engin' | 'betonniere' | 'compacteur' | 'grue' | 'autre';
type EquipmentStatus = 'disponible' | 'en_service' | 'maintenance' | 'hors_service';

type UsageType = 'chantier' | 'location' | 'maintenance';

interface EquipmentItem {
  id: string;
  code: string;
  designation: string;
  type: EquipmentType;
  marque: string;
  modele: string;
  matricule: string;
  unite: 'h' | 'jour';
  compteur: number;
  status: EquipmentStatus;
  coutHoraire: number;
  dateAcquisition: string;
  affectation?: string;
}

interface EquipmentUsage {
  id: string;
  equipmentId: string;
  date: string;
  usageType: UsageType;
  heures: number;
  chantier: string;
  conducteur: string;
  coutUnitaire: number;
}

const initialEquipment: EquipmentItem[] = [
  {
    id: 'EQ-001',
    code: 'ENG-01',
    designation: 'Pelle hydraulique 20T',
    type: 'engin',
    marque: 'CAT',
    modele: '320D',
    matricule: 'ENG-1234-A',
    unite: 'h',
    compteur: 2450,
    status: 'en_service',
    coutHoraire: 450,
    dateAcquisition: '2021-05-12',
    affectation: 'Chantier Résidence Al Andalous'
  },
  {
    id: 'EQ-002',
    code: 'BET-01',
    designation: 'Bétonnière 350L',
    type: 'betonniere',
    marque: 'IMER',
    modele: 'Syntesi 350',
    matricule: 'BET-5588-B',
    unite: 'jour',
    compteur: 320,
    status: 'disponible',
    coutHoraire: 120,
    dateAcquisition: '2022-09-01',
    affectation: 'Dépôt principal'
  },
  {
    id: 'EQ-003',
    code: 'GRU-02',
    designation: 'Grue à tour 35m',
    type: 'grue',
    marque: 'Potain',
    modele: 'MC85B',
    matricule: 'GRU-7744-C',
    unite: 'h',
    compteur: 1280,
    status: 'maintenance',
    coutHoraire: 650,
    dateAcquisition: '2020-03-15',
    affectation: 'Chantier Zone Industrielle'
  }
];

const initialUsages: EquipmentUsage[] = [
  {
    id: 'US-001',
    equipmentId: 'EQ-001',
    date: '2024-03-10',
    usageType: 'chantier',
    heures: 8,
    chantier: 'Résidence Al Andalous',
    conducteur: 'Hassan Benali',
    coutUnitaire: 450
  },
  {
    id: 'US-002',
    equipmentId: 'EQ-001',
    date: '2024-03-11',
    usageType: 'chantier',
    heures: 6,
    chantier: 'Résidence Al Andalous',
    conducteur: 'Hassan Benali',
    coutUnitaire: 450
  },
  {
    id: 'US-003',
    equipmentId: 'EQ-003',
    date: '2024-03-12',
    usageType: 'maintenance',
    heures: 2,
    chantier: 'Atelier central',
    conducteur: 'Chef atelier',
    coutUnitaire: 0
  }
];

const statusBadge: Record<EquipmentStatus, string> = {
  disponible: 'bg-green-50 text-green-600',
  en_service: 'bg-blue-50 text-blue-600',
  maintenance: 'bg-amber-50 text-amber-600',
  hors_service: 'bg-red-50 text-red-600'
};

const typeLabel: Record<EquipmentType, string> = {
  engin: 'Engin',
  betonniere: 'Bétonnière',
  compacteur: 'Compacteur',
  grue: 'Grue',
  autre: 'Autre'
};

export default function EquipmentModule() {
  const [equipments, setEquipments] = useState<EquipmentItem[]>(initialEquipment);
  const [usages] = useState<EquipmentUsage[]>(initialUsages);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<EquipmentType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    code: '',
    designation: '',
    type: 'engin' as EquipmentType,
    marque: '',
    modele: '',
    matricule: '',
    unite: 'h' as EquipmentItem['unite'],
    compteur: 0,
    status: 'disponible' as EquipmentStatus,
    coutHoraire: 0,
    dateAcquisition: new Date().toISOString().split('T')[0],
    affectation: ''
  });

  const filtered = useMemo(() => {
    return equipments.filter((item) => {
      const matchesSearch = `${item.code} ${item.designation} ${item.marque} ${item.modele}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [equipments, search, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    const enService = equipments.filter((e) => e.status === 'en_service').length;
    const enMaintenance = equipments.filter((e) => e.status === 'maintenance').length;
    const valeurUtilisation = usages.reduce((s, u) => s + u.heures * u.coutUnitaire, 0);
    return { enService, enMaintenance, valeurUtilisation };
  }, [equipments, usages]);

  const handleCreate = () => {
    if (!form.code || !form.designation) return;
    const newItem: EquipmentItem = {
      id: `EQ-${Date.now()}`,
      code: form.code,
      designation: form.designation,
      type: form.type,
      marque: form.marque,
      modele: form.modele,
      matricule: form.matricule,
      unite: form.unite,
      compteur: Number(form.compteur),
      status: form.status,
      coutHoraire: Number(form.coutHoraire),
      dateAcquisition: form.dateAcquisition,
      affectation: form.affectation
    };
    setEquipments((prev) => [newItem, ...prev]);
    setShowModal(false);
    setForm({
      code: '',
      designation: '',
      type: 'engin',
      marque: '',
      modele: '',
      matricule: '',
      unite: 'h',
      compteur: 0,
      status: 'disponible',
      coutHoraire: 0,
      dateAcquisition: new Date().toISOString().split('T')[0],
      affectation: ''
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Parc Matériel & Engins</h2>
          <p className="text-sm text-gray-500 mt-1">Suivi des engins, bétonnières et équipements</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
        >
          <Plus size={16} />
          Nouvel engin
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Truck size={16} className="text-blue-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">En service</p>
          </div>
          <p className="text-2xl font-black text-blue-600">{stats.enService}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">En maintenance</p>
          </div>
          <p className="text-2xl font-black text-amber-600">{stats.enMaintenance}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Fuel size={16} className="text-emerald-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Valeur utilisation</p>
          </div>
          <p className="text-2xl font-black text-emerald-600">{formatCurrency(stats.valeurUtilisation)}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un engin..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as EquipmentType | 'all')}
              className="pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
            >
              <option value="all">Tous types</option>
              {Object.keys(typeLabel).map((key) => (
                <option key={key} value={key}>{typeLabel[key as EquipmentType]}</option>
              ))}
            </select>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as EquipmentStatus | 'all')}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="all">Tous statuts</option>
            <option value="disponible">Disponible</option>
            <option value="en_service">En service</option>
            <option value="maintenance">Maintenance</option>
            <option value="hors_service">Hors service</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Wrench size={16} className="text-violet-500" />
              Liste des équipements
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Type</th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Compteur</th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Coût</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                        {item.code}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-800 font-medium">
                      <p>{item.designation}</p>
                      <p className="text-xs text-gray-400">{item.marque} {item.modele} • {item.matricule}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {typeLabel[item.type]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700">
                      {formatNumber(item.compteur)} {item.unite}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatNumber(item.coutHoraire)} DH</td>
                    <td className="py-3 px-4 text-center">
                      <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', statusBadge[item.status])}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setForm({
                              code: item.code,
                              designation: item.designation,
                              type: item.type,
                              marque: item.marque,
                              modele: item.modele,
                              matricule: item.matricule,
                              unite: item.unite,
                              compteur: item.compteur,
                              status: item.status,
                              coutHoraire: item.coutHoraire,
                              dateAcquisition: item.dateAcquisition,
                              affectation: item.affectation || ''
                            });
                            setShowModal(true);
                          }}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => setEquipments((prev) => prev.filter((eq) => eq.id !== item.id))}
                          className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <ClipboardList size={16} className="text-violet-500" />
              Utilisation récente
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {usages.map((usage) => {
              const eq = equipments.find((e) => e.id === usage.equipmentId);
              return (
                <div key={usage.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{eq?.designation || 'Équipement'}</p>
                      <p className="text-xs text-gray-500">{formatDate(usage.date)} • {usage.chantier}</p>
                    </div>
                    <span className={cn(
                      'text-xs font-semibold px-2.5 py-1 rounded-full',
                      usage.usageType === 'chantier' ? 'bg-blue-50 text-blue-600' :
                      usage.usageType === 'maintenance' ? 'bg-amber-50 text-amber-600' :
                      'bg-green-50 text-green-600'
                    )}>
                      {usage.usageType}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {usage.heures} h • {usage.conducteur} • {formatCurrency(usage.heures * usage.coutUnitaire)}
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
              <h3 className="font-bold text-gray-900">Nouvel équipement</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Code</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Désignation</label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as EquipmentType })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    {Object.keys(typeLabel).map((key) => (
                      <option key={key} value={key}>{typeLabel[key as EquipmentType]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Statut</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as EquipmentStatus })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="en_service">En service</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="hors_service">Hors service</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Marque</label>
                  <input
                    type="text"
                    value={form.marque}
                    onChange={(e) => setForm({ ...form, marque: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Modèle</label>
                  <input
                    type="text"
                    value={form.modele}
                    onChange={(e) => setForm({ ...form, modele: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Matricule</label>
                <input
                  type="text"
                  value={form.matricule}
                  onChange={(e) => setForm({ ...form, matricule: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Unité</label>
                  <select
                    value={form.unite}
                    onChange={(e) => setForm({ ...form, unite: e.target.value as EquipmentItem['unite'] })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="h">Heures</option>
                    <option value="jour">Jour</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Compteur</label>
                  <input
                    type="number"
                    value={form.compteur}
                    onChange={(e) => setForm({ ...form, compteur: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Coût horaire (DH)</label>
                <input
                  type="number"
                  value={form.coutHoraire}
                  onChange={(e) => setForm({ ...form, coutHoraire: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Affectation</label>
                <input
                  type="text"
                  value={form.affectation}
                  onChange={(e) => setForm({ ...form, affectation: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">
                  Annuler
                </button>
                <button onClick={handleCreate} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
