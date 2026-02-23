import React, { useMemo, useState } from 'react';
import {
  Truck,
  Droplet,
  Wrench,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle,
  FileText,
  Filter,
  Pencil,
  X,
  ClipboardCheck
} from 'lucide-react';
import { formatCurrency, formatDate, formatNumber } from '../../utils/format';
import { cn } from '../../utils/cn';

// Types
type VehicleType = 'engin' | 'camion' | 'vehicule_leger';
type VehicleStatus = 'service' | 'panne' | 'maintenance' | 'vendu';

type MaintenanceType = 'preventif' | 'curatif' | 'administratif';

type MaintenanceStatus = 'planifie' | 'realise' | 'retard';

interface Vehicle {
  id: string;
  code: string;
  type: VehicleType;
  marque: string;
  modele: string;
  matricule: string;
  kilometrage: number;
  unite: 'km' | 'h';
  status: VehicleStatus;
  assuranceDate: string;
  visiteDate: string;
  vignetteDate: string;
  chauffeurActual?: string;
}

interface Consumption {
  id: string;
  vehicleId: string;
  date: string;
  quantite: number;
  prixUnitaire: number;
  montantTotal: number;
  compteur: number;
  lieu: string;
  conducteur: string;
}

interface Maintenance {
  id: string;
  vehicleId: string;
  type: MaintenanceType;
  categorie: 'vidange' | 'pneu' | 'mecanique' | 'carrosserie' | 'assurance' | 'vignette' | 'visite';
  date: string;
  description: string;
  cout: number;
  fournisseur: string;
  statut: MaintenanceStatus;
}

const MOCK_VEHICLES: Vehicle[] = [
  {
    id: '1',
    code: 'V-01',
    type: 'vehicule_leger',
    marque: 'Dacia',
    modele: 'Dokker',
    matricule: '12345-A-6',
    kilometrage: 145000,
    unite: 'km',
    status: 'service',
    assuranceDate: '2024-12-31',
    visiteDate: '2024-06-15',
    vignetteDate: '2024-01-31',
    chauffeurActual: 'Ahmed Alami'
  },
  {
    id: '2',
    code: 'E-01',
    type: 'engin',
    marque: 'JCB',
    modele: '3CX',
    matricule: '98765-B-26',
    kilometrage: 4500,
    unite: 'h',
    status: 'service',
    assuranceDate: '2024-11-30',
    visiteDate: '2024-08-20',
    vignetteDate: '2024-01-31',
    chauffeurActual: 'Karim Driver'
  },
  {
    id: '3',
    code: 'C-01',
    type: 'camion',
    marque: 'Mitsubishi',
    modele: 'Canter',
    matricule: '45678-D-1',
    kilometrage: 210000,
    unite: 'km',
    status: 'maintenance',
    assuranceDate: '2024-10-15',
    visiteDate: '2024-05-10',
    vignetteDate: '2024-01-31',
    chauffeurActual: 'Said Transport'
  }
];

const MOCK_CONSUMPTION: Consumption[] = [
  {
    id: '1',
    vehicleId: '1',
    date: '2024-03-01',
    quantite: 45,
    prixUnitaire: 13.5,
    montantTotal: 607.5,
    compteur: 144500,
    lieu: 'Shell Casablanca',
    conducteur: 'Ahmed Alami'
  },
  {
    id: '2',
    vehicleId: '2',
    date: '2024-03-02',
    quantite: 120,
    prixUnitaire: 12.8,
    montantTotal: 1536,
    compteur: 4480,
    lieu: 'Citerne Chantier',
    conducteur: 'Karim Driver'
  },
  {
    id: '3',
    vehicleId: '3',
    date: '2024-03-03',
    quantite: 80,
    prixUnitaire: 13.5,
    montantTotal: 1080,
    compteur: 209800,
    lieu: 'Afriquia Tanger',
    conducteur: 'Said Transport'
  }
];

const MOCK_MAINTENANCE: Maintenance[] = [
  {
    id: '1',
    vehicleId: '3',
    type: 'curatif',
    categorie: 'mecanique',
    date: '2024-03-05',
    description: 'Remplacement embrayage',
    cout: 4500,
    fournisseur: 'Garage Auto-Atlas',
    statut: 'realise'
  },
  {
    id: '2',
    vehicleId: '1',
    type: 'preventif',
    categorie: 'vidange',
    date: '2024-03-15',
    description: 'Vidange complète + Filtres',
    cout: 850,
    fournisseur: 'Speedy',
    statut: 'planifie'
  }
];

const typeLabel: Record<VehicleType, string> = {
  engin: 'Engin',
  camion: 'Camion',
  vehicule_leger: 'Véhicule léger'
};

const statusLabel: Record<VehicleStatus, string> = {
  service: 'En service',
  panne: 'En panne',
  maintenance: 'Maintenance',
  vendu: 'Vendu'
};

const ParcAutoModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'flotte' | 'carburant' | 'maintenance'>('dashboard');
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [consumptions, setConsumptions] = useState<Consumption[]>(MOCK_CONSUMPTION);
  const [maintenances, setMaintenances] = useState<Maintenance[]>(MOCK_MAINTENANCE);

  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState<VehicleStatus | 'all'>('all');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<VehicleType | 'all'>('all');

  const [fuelVehicleFilter, setFuelVehicleFilter] = useState<string>('all');
  const [fuelSearch, setFuelSearch] = useState('');

  const [maintenanceStatusFilter, setMaintenanceStatusFilter] = useState<MaintenanceStatus | 'all'>('all');
  const [maintenanceSearch, setMaintenanceSearch] = useState('');

  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleForm, setVehicleForm] = useState<Partial<Vehicle>>({
    type: 'vehicule_leger',
    status: 'service',
    unite: 'km'
  });

  const [showFuelModal, setShowFuelModal] = useState(false);
  const [fuelForm, setFuelForm] = useState<Partial<Consumption>>({
    date: new Date().toISOString().split('T')[0],
    quantite: 0,
    prixUnitaire: 13.5,
    montantTotal: 0
  });

  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState<Partial<Maintenance>>({
    type: 'preventif',
    categorie: 'vidange',
    statut: 'planifie',
    date: new Date().toISOString().split('T')[0]
  });

  const totalVehicles = vehicles.length;
  const activeVehicles = vehicles.filter((v) => v.status === 'service').length;
  const currentMonth = new Date().getMonth();
  const monthlyFuelCost = consumptions
    .filter((c) => new Date(c.date).getMonth() === currentMonth)
    .reduce((acc, curr) => acc + curr.montantTotal, 0);
  const monthlyMaintenanceCost = maintenances
    .filter((m) => new Date(m.date).getMonth() === currentMonth)
    .reduce((acc, curr) => acc + curr.cout, 0);

  const pendingMaintenance = maintenances.filter((m) => m.statut !== 'realise').length;

  const getVehicleName = (id: string) => {
    const v = vehicles.find((vehicle) => vehicle.id === id);
    return v ? `${v.marque} ${v.modele} (${v.matricule})` : 'Inconnu';
  };

  const getDaysTo = (dateStr: string) => {
    const target = new Date(dateStr).getTime();
    const now = new Date().getTime();
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  };

  const alerts = useMemo(() => {
    return vehicles.flatMap((v) => {
      const alertsList: { id: string; label: string; date: string; days: number }[] = [];
      const assuranceDays = getDaysTo(v.assuranceDate);
      const visiteDays = getDaysTo(v.visiteDate);
      const vignetteDays = getDaysTo(v.vignetteDate);

      if (assuranceDays <= 30) alertsList.push({ id: `${v.id}-assurance`, label: 'Assurance', date: v.assuranceDate, days: assuranceDays });
      if (visiteDays <= 30) alertsList.push({ id: `${v.id}-visite`, label: 'Visite Technique', date: v.visiteDate, days: visiteDays });
      if (vignetteDays <= 30) alertsList.push({ id: `${v.id}-vignette`, label: 'Vignette', date: v.vignetteDate, days: vignetteDays });

      return alertsList.map((alert) => ({
        ...alert,
        vehicle: `${v.marque} ${v.modele}`,
        matricule: v.matricule
      }));
    });
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const searchValue = `${vehicle.marque} ${vehicle.modele} ${vehicle.matricule} ${vehicle.code}`.toLowerCase();
      const matchesSearch = searchValue.includes(vehicleSearch.toLowerCase());
      const matchesStatus = vehicleStatusFilter === 'all' || vehicle.status === vehicleStatusFilter;
      const matchesType = vehicleTypeFilter === 'all' || vehicle.type === vehicleTypeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [vehicles, vehicleSearch, vehicleStatusFilter, vehicleTypeFilter]);

  const filteredFuel = useMemo(() => {
    return consumptions.filter((item) => {
      const matchesVehicle = fuelVehicleFilter === 'all' || item.vehicleId === fuelVehicleFilter;
      const matchesSearch = item.lieu.toLowerCase().includes(fuelSearch.toLowerCase()) ||
        item.conducteur.toLowerCase().includes(fuelSearch.toLowerCase());
      return matchesVehicle && matchesSearch;
    });
  }, [consumptions, fuelVehicleFilter, fuelSearch]);

  const filteredMaintenance = useMemo(() => {
    return maintenances.filter((item) => {
      const matchesStatus = maintenanceStatusFilter === 'all' || item.statut === maintenanceStatusFilter;
      const matchesSearch = item.description.toLowerCase().includes(maintenanceSearch.toLowerCase()) ||
        getVehicleName(item.vehicleId).toLowerCase().includes(maintenanceSearch.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [maintenances, maintenanceStatusFilter, maintenanceSearch]);

  const handleVehicleSave = () => {
    if (!vehicleForm.marque || !vehicleForm.modele || !vehicleForm.matricule) return;
    if (editingVehicleId) {
      setVehicles((prev) => prev.map((v) => (v.id === editingVehicleId ? { ...v, ...vehicleForm } as Vehicle : v)));
    } else {
      setVehicles((prev) => [
        {
          id: `V-${Date.now()}`,
          code: vehicleForm.code || `V-${prev.length + 1}`,
          type: vehicleForm.type || 'vehicule_leger',
          marque: vehicleForm.marque || '',
          modele: vehicleForm.modele || '',
          matricule: vehicleForm.matricule || '',
          kilometrage: vehicleForm.kilometrage || 0,
          unite: vehicleForm.unite || 'km',
          status: vehicleForm.status || 'service',
          assuranceDate: vehicleForm.assuranceDate || new Date().toISOString().split('T')[0],
          visiteDate: vehicleForm.visiteDate || new Date().toISOString().split('T')[0],
          vignetteDate: vehicleForm.vignetteDate || new Date().toISOString().split('T')[0],
          chauffeurActual: vehicleForm.chauffeurActual || ''
        },
        ...prev
      ]);
    }
    setShowVehicleModal(false);
    setEditingVehicleId(null);
    setVehicleForm({ type: 'vehicule_leger', status: 'service', unite: 'km' });
  };

  const handleFuelSave = () => {
    if (!fuelForm.vehicleId || !fuelForm.quantite || !fuelForm.prixUnitaire) return;
    const montantTotal = (fuelForm.quantite || 0) * (fuelForm.prixUnitaire || 0);
    setConsumptions((prev) => [
      {
        id: `F-${Date.now()}`,
        vehicleId: fuelForm.vehicleId as string,
        date: fuelForm.date || new Date().toISOString().split('T')[0],
        quantite: fuelForm.quantite || 0,
        prixUnitaire: fuelForm.prixUnitaire || 0,
        montantTotal,
        compteur: fuelForm.compteur || 0,
        lieu: fuelForm.lieu || 'Station',
        conducteur: fuelForm.conducteur || '-'
      },
      ...prev
    ]);
    setShowFuelModal(false);
    setFuelForm({ date: new Date().toISOString().split('T')[0], quantite: 0, prixUnitaire: 13.5, montantTotal: 0 });
  };

  const handleMaintenanceSave = () => {
    if (!maintenanceForm.vehicleId || !maintenanceForm.description) return;
    setMaintenances((prev) => [
      {
        id: `M-${Date.now()}`,
        vehicleId: maintenanceForm.vehicleId as string,
        type: maintenanceForm.type || 'preventif',
        categorie: maintenanceForm.categorie || 'vidange',
        date: maintenanceForm.date || new Date().toISOString().split('T')[0],
        description: maintenanceForm.description || '',
        cout: maintenanceForm.cout || 0,
        fournisseur: maintenanceForm.fournisseur || '-',
        statut: maintenanceForm.statut || 'planifie'
      },
      ...prev
    ]);
    setShowMaintenanceModal(false);
    setMaintenanceForm({ type: 'preventif', categorie: 'vidange', statut: 'planifie', date: new Date().toISOString().split('T')[0] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Parc Auto & Carburant</h1>
          <p className="text-slate-500">Gestion de la flotte, maintenance et consommation</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600">
            <FileText className="w-5 h-5" />
          </button>
          <button className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600">
            <ClipboardCheck className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
        {[
          { id: 'dashboard', label: 'Tableau de Bord' },
          { id: 'flotte', label: 'Flotte Véhicules' },
          { id: 'carburant', label: 'Carburant' },
          { id: 'maintenance', label: 'Maintenance' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Parc Total</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-2">{totalVehicles}</h3>
                  <p className="text-xs text-green-600 mt-1 flex items-center">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {activeVehicles} en service
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Truck className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Conso Mensuelle</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-2">{formatCurrency(monthlyFuelCost)}</h3>
                  <p className="text-xs text-slate-500 mt-1">Gasoil ce mois</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <Droplet className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Coût Entretien</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-2">{formatCurrency(monthlyMaintenanceCost)}</h3>
                  <p className="text-xs text-slate-500 mt-1">Ce mois</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Wrench className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Maintenances en attente</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-2">{pendingMaintenance}</h3>
                  <p className="text-xs text-red-600 mt-1">Planifier actions</p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center">
                <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
                Alertes Administratives
              </h3>
              <span className="text-xs text-slate-400">Alertes ≤ 30 jours</span>
            </div>
            <div className="space-y-3">
              {alerts.length === 0 && (
                <div className="text-sm text-slate-500">Aucune alerte détectée.</div>
              )}
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{alert.label} — {alert.vehicle}</p>
                    <p className="text-sm text-slate-600">{alert.matricule} • Expire le {formatDate(alert.date)}</p>
                  </div>
                  <span className="text-xs font-semibold text-orange-700">{alert.days} j</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'flotte' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div className="flex flex-col md:flex-row gap-3 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Rechercher un véhicule..."
                  className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                  value={vehicleSearch}
                  onChange={(e) => setVehicleSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <select
                    value={vehicleTypeFilter}
                    onChange={(e) => setVehicleTypeFilter(e.target.value as VehicleType | 'all')}
                    className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    <option value="all">Tous types</option>
                    <option value="engin">Engins</option>
                    <option value="camion">Camions</option>
                    <option value="vehicule_leger">Véhicules légers</option>
                  </select>
                </div>
                <select
                  value={vehicleStatusFilter}
                  onChange={(e) => setVehicleStatusFilter(e.target.value as VehicleStatus | 'all')}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                >
                  <option value="all">Tous statuts</option>
                  <option value="service">En service</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="panne">En panne</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingVehicleId(null);
                setVehicleForm({ type: 'vehicule_leger', status: 'service', unite: 'km' });
                setShowVehicleModal(true);
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Nouveau Véhicule
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Véhicule</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Matricule</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Type</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Compteur</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Statut</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Conducteur</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mr-3">
                          <Truck className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                          <div className="font-medium text-slate-800">{vehicle.marque} {vehicle.modele}</div>
                          <div className="text-xs text-slate-500">{vehicle.code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-600">{vehicle.matricule}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 capitalize">{typeLabel[vehicle.type]}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      {formatNumber(vehicle.kilometrage)} {vehicle.unite}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        'px-2 py-1 rounded-full text-xs font-medium',
                        vehicle.status === 'service'
                          ? 'bg-green-100 text-green-800'
                          : vehicle.status === 'panne'
                          ? 'bg-red-100 text-red-800'
                          : vehicle.status === 'maintenance'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-gray-100 text-gray-800'
                      )}>
                        {statusLabel[vehicle.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{vehicle.chauffeurActual || '-'}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => {
                          setEditingVehicleId(vehicle.id);
                          setVehicleForm(vehicle);
                          setShowVehicleModal(true);
                        }}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'carburant' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-1 flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Rechercher lieu ou conducteur..."
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg w-full"
                  value={fuelSearch}
                  onChange={(e) => setFuelSearch(e.target.value)}
                />
              </div>
              <select
                value={fuelVehicleFilter}
                onChange={(e) => setFuelVehicleFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="all">Tous véhicules</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>{v.marque} {v.modele}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowFuelModal(true)}
              className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Nouveau Plein
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Véhicule</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Lieu</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Quantité</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Prix/L</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Total</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Compteur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFuel.map((conso) => (
                  <tr key={conso.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(conso.date)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">{getVehicleName(conso.vehicleId)}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{conso.lieu}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">{formatNumber(conso.quantite)} L</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatNumber(conso.prixUnitaire)} DH</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800">{formatCurrency(conso.montantTotal)}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatNumber(conso.compteur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-1 flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Rechercher une maintenance..."
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg w-full"
                  value={maintenanceSearch}
                  onChange={(e) => setMaintenanceSearch(e.target.value)}
                />
              </div>
              <select
                value={maintenanceStatusFilter}
                onChange={(e) => setMaintenanceStatusFilter(e.target.value as MaintenanceStatus | 'all')}
                className="px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="all">Tous statuts</option>
                <option value="planifie">Planifié</option>
                <option value="realise">Réalisé</option>
                <option value="retard">Retard</option>
              </select>
            </div>
            <button
              onClick={() => setShowMaintenanceModal(true)}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Intervention
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMaintenance.map((m) => (
              <div key={m.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-start space-x-4">
                <div className={cn(
                  'p-3 rounded-lg',
                  m.type === 'curatif' ? 'bg-red-50 text-red-600' :
                  m.type === 'administratif' ? 'bg-amber-50 text-amber-600' :
                  'bg-green-50 text-green-600'
                )}>
                  <Wrench className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800">{m.description}</h4>
                      <p className="text-sm text-slate-600">{getVehicleName(m.vehicleId)}</p>
                    </div>
                    <span className="text-sm font-bold text-slate-800">{formatCurrency(m.cout)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-500">
                    <span>{formatDate(m.date)} • {m.fournisseur}</span>
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-medium',
                      m.statut === 'realise' ? 'bg-green-100 text-green-800' :
                      m.statut === 'retard' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    )}>
                      {m.statut.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showVehicleModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">{editingVehicleId ? 'Modifier le véhicule' : 'Nouveau véhicule'}</h3>
              <button onClick={() => setShowVehicleModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                <select
                  value={vehicleForm.type}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, type: e.target.value as VehicleType })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  <option value="vehicule_leger">Véhicule léger</option>
                  <option value="camion">Camion</option>
                  <option value="engin">Engin</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Statut</label>
                <select
                  value={vehicleForm.status}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, status: e.target.value as VehicleStatus })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  <option value="service">En service</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="panne">En panne</option>
                  <option value="vendu">Vendu</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Marque</label>
                <input
                  value={vehicleForm.marque || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, marque: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Modèle</label>
                <input
                  value={vehicleForm.modele || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, modele: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Matricule</label>
                <input
                  value={vehicleForm.matricule || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, matricule: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Compteur</label>
                <input
                  type="number"
                  value={vehicleForm.kilometrage || 0}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, kilometrage: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Unité</label>
                <select
                  value={vehicleForm.unite}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, unite: e.target.value as Vehicle['unite'] })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  <option value="km">Km</option>
                  <option value="h">Heures</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Chauffeur</label>
                <input
                  value={vehicleForm.chauffeurActual || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, chauffeurActual: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Assurance</label>
                <input
                  type="date"
                  value={vehicleForm.assuranceDate || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, assuranceDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Visite technique</label>
                <input
                  type="date"
                  value={vehicleForm.visiteDate || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, visiteDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Vignette</label>
                <input
                  type="date"
                  value={vehicleForm.vignetteDate || ''}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, vignetteDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowVehicleModal(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm">
                Annuler
              </button>
              <button onClick={handleVehicleSave} className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showFuelModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouveau plein carburant</h3>
              <button onClick={() => setShowFuelModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Véhicule</label>
                <select
                  value={fuelForm.vehicleId || ''}
                  onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  <option value="">Sélectionner</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.marque} {v.modele}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                  <input
                    type="date"
                    value={fuelForm.date || ''}
                    onChange={(e) => setFuelForm({ ...fuelForm, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Compteur</label>
                  <input
                    type="number"
                    value={fuelForm.compteur || 0}
                    onChange={(e) => setFuelForm({ ...fuelForm, compteur: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Quantité (L)</label>
                  <input
                    type="number"
                    value={fuelForm.quantite || 0}
                    onChange={(e) => setFuelForm({ ...fuelForm, quantite: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Prix/L</label>
                  <input
                    type="number"
                    value={fuelForm.prixUnitaire || 0}
                    onChange={(e) => setFuelForm({ ...fuelForm, prixUnitaire: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Lieu</label>
                <input
                  value={fuelForm.lieu || ''}
                  onChange={(e) => setFuelForm({ ...fuelForm, lieu: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Conducteur</label>
                <input
                  value={fuelForm.conducteur || ''}
                  onChange={(e) => setFuelForm({ ...fuelForm, conducteur: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Total</span>
                <span className="text-sm font-bold text-orange-700">
                  {formatCurrency((fuelForm.quantite || 0) * (fuelForm.prixUnitaire || 0))}
                </span>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowFuelModal(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm">
                Annuler
              </button>
              <button onClick={handleFuelSave} className="px-4 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-semibold">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showMaintenanceModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouvelle intervention</h3>
              <button onClick={() => setShowMaintenanceModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Véhicule</label>
                <select
                  value={maintenanceForm.vehicleId || ''}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, vehicleId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  <option value="">Sélectionner</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.marque} {v.modele}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                  <select
                    value={maintenanceForm.type}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, type: e.target.value as MaintenanceType })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="preventif">Préventif</option>
                    <option value="curatif">Curatif</option>
                    <option value="administratif">Administratif</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Statut</label>
                  <select
                    value={maintenanceForm.statut}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, statut: e.target.value as MaintenanceStatus })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="planifie">Planifié</option>
                    <option value="realise">Réalisé</option>
                    <option value="retard">Retard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                <input
                  type="date"
                  value={maintenanceForm.date || ''}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                <input
                  value={maintenanceForm.description || ''}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Fournisseur</label>
                <input
                  value={maintenanceForm.fournisseur || ''}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, fournisseur: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Coût (DH)</label>
                <input
                  type="number"
                  value={maintenanceForm.cout || 0}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, cout: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowMaintenanceModal(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm">
                Annuler
              </button>
              <button onClick={handleMaintenanceSave} className="px-4 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParcAutoModule;
