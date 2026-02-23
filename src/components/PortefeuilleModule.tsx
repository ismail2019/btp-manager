import { useState, useMemo } from 'react';
import { 
  Building2, MapPin, Briefcase, Calendar, AlertTriangle, 
  Search, Filter, ChevronRight, TrendingUp, DollarSign,
  PieChart as PieChartIcon, LayoutGrid, List
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { marketsList } from '../data/marketsData';
import { appointments } from '../data/crmData';
import { formatCurrency, formatNumber, formatDate } from '../utils/format';
import { cn } from '../utils/cn';

interface PortefeuilleModuleProps {
  onSelectMarket: (marketId: string) => void;
}

export function PortefeuilleModule({ onSelectMarket }: PortefeuilleModuleProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const regions = [...new Set(marketsList.map(m => m.region))];

  const filteredMarkets = useMemo(() => {
    return marketsList.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                          m.numeroMarche.toLowerCase().includes(search.toLowerCase()) ||
                          m.entreprise.toLowerCase().includes(search.toLowerCase());
      const matchesRegion = regionFilter === 'all' || m.region === regionFilter;
      const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchesSearch && matchesRegion && matchesStatus;
    });
  }, [search, regionFilter, statusFilter]);

  // Global KPIs
  const totalBudget = marketsList.reduce((acc, m) => acc + m.montantInitialHT, 0);
  const totalRestant = marketsList.reduce((acc, m) => acc + m.restantAPayer, 0);
  const totalPaye = totalBudget - totalRestant;
  const avgProgress = Math.round(marketsList.reduce((acc, m) => acc + m.progressionPhysique, 0) / marketsList.length);

  const todayStr = new Date().toISOString().split('T')[0];
  const visibleRoles = ['Admin', 'Secrétaire'];
  const visibleAppointments = appointments.filter(
    (appt) => !appt.assignedTo || visibleRoles.includes(appt.assignedTo)
  );
  const todayAppointments = visibleAppointments.filter(
    (appt) => appt.date === todayStr && appt.status === 'a_venir'
  );
  const upcomingAppointments = visibleAppointments
    .filter((appt) => appt.status === 'a_venir')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 2);
  const displayAppointments = todayAppointments.length > 0 ? todayAppointments : upcomingAppointments;
  const appointmentLabel = todayAppointments.length > 0 ? "Rendez-vous du jour" : 'Prochains rendez-vous';
  
  // Chart Data
  const statusData = [
    { name: 'En cours', value: marketsList.filter(m => m.status === 'en_cours').length, color: '#3b82f6' },
    { name: 'Terminé', value: marketsList.filter(m => m.status === 'termine' || m.status === 'receptionne').length, color: '#22c55e' },
    { name: 'Suspendu/Arrêt', value: marketsList.filter(m => m.status === 'suspendu' || m.status === 'en_arret').length, color: '#ef4444' },
  ];

  const budgetByRegion = regions.map(region => ({
    name: region,
    value: marketsList.filter(m => m.region === region).reduce((acc, m) => acc + m.montantInitialHT, 0)
  })).sort((a, b) => b.value - a.value);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'en_cours': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'termine': return 'bg-green-50 text-green-600 border-green-200';
      case 'receptionne': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'suspendu': return 'bg-amber-50 text-amber-600 border-amber-200';
      case 'en_arret': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'en_cours': return 'En cours';
      case 'termine': return 'Terminé';
      case 'receptionne': return 'Réceptionné';
      case 'suspendu': return 'Suspendu';
      case 'en_arret': return 'En arrêt';
      default: return status;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portefeuille des Marchés</h1>
          <p className="text-sm text-gray-500 mt-1">Vue d'ensemble Administration — Exercice 2024</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-sm font-medium text-gray-700">Système Connecté (TGR)</span>
          </div>
        </div>
      </div>

      {/* Global Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Briefcase size={18} className="text-violet-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Budget Global Engagé</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{formatNumber(totalBudget / 1000000)} M DH</p>
          <p className="text-xs text-gray-400 mt-1">{marketsList.length} marchés actifs</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={18} className="text-green-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Paiements Effectués</p>
          </div>
          <p className="text-2xl font-black text-green-600">{formatNumber(totalPaye / 1000000)} M DH</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 bg-gray-100 rounded-full h-1.5">
              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${(totalPaye / totalBudget) * 100}%` }}></div>
            </div>
            <span className="text-xs font-bold text-green-600">{Math.round((totalPaye / totalBudget) * 100)}%</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={18} className="text-blue-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Avancement Physique Moyen</p>
          </div>
          <p className="text-2xl font-black text-blue-600">{avgProgress}%</p>
          <p className="text-xs text-gray-400 mt-1">Pondéré par montant</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={18} className="text-emerald-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">{appointmentLabel}</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{displayAppointments.length}</p>
          <div className="mt-2 space-y-1">
            {displayAppointments.length === 0 && (
              <p className="text-xs text-emerald-600 font-medium">Aucun rendez-vous planifié</p>
            )}
            {displayAppointments.map((appt) => (
              <div key={appt.id} className="text-xs text-emerald-700 font-medium flex flex-wrap items-center justify-between gap-2">
                <span className="line-clamp-1">{appt.title}</span>
                <span className="text-[10px] text-emerald-600">{appt.assignedTo || 'Non assigné'}</span>
                <span>{formatDate(appt.date)} · {appt.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin size={16} className="text-violet-500" />
            Répartition Budgétaire par Région
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetByRegion} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: any) => [formatCurrency(Number(value) || 0), 'Budget']}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <PieChartIcon size={16} className="text-blue-500" />
            État des Marchés
          </h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center -mt-4">
              <span className="text-3xl font-bold text-gray-900">{marketsList.length}</span>
              <p className="text-xs text-gray-500">Total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm sticky top-0 z-10">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un marché, une entreprise, un N°..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <div className="relative min-w-[140px]">
              <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 appearance-none"
              >
                <option value="all">Toutes Régions</option>
                {regions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="relative min-w-[140px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-4 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 appearance-none"
              >
                <option value="all">Tous Statuts</option>
                <option value="en_cours">En cours</option>
                <option value="termine">Terminé</option>
                <option value="suspendu">Suspendu</option>
              </select>
            </div>

            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              <button 
                onClick={() => setViewMode('grid')}
                className={cn('p-2 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400')}
              >
                <LayoutGrid size={18} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={cn('p-2 rounded-lg transition-colors', viewMode === 'list' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400')}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Markets Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMarkets.map((market) => (
            <div 
              key={market.id}
              onClick={() => onSelectMarket(market.id)}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all cursor-pointer group overflow-hidden"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <span className={cn('text-[10px] font-bold px-2.5 py-1 rounded-full border', getStatusBadge(market.status))}>
                    {getStatusLabel(market.status)}
                  </span>
                  {market.alerte !== 'Aucune' && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full animate-pulse">
                      <AlertTriangle size={10} /> {market.alerte}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-violet-600 transition-colors">
                  {market.name}
                </h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Building2 size={12} />
                    <span className="truncate">{market.entreprise}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <MapPin size={12} />
                    <span className="truncate">{market.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar size={12} />
                    <span>Fin: {formatDate(market.endDate)}</span>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-500 font-medium">Avancement</span>
                    <span className="text-xs font-bold text-blue-600">{market.progressionPhysique}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${market.progressionPhysique}%` }}></div>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                    <span className="text-xs text-gray-500">Budget</span>
                    <span className="text-sm font-bold text-gray-900">{formatNumber(market.montantInitialHT)} DH</span>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex justify-between items-center">
                <span className="text-[10px] font-mono text-gray-400">{market.numeroMarche}</span>
                <span className="flex items-center gap-1 text-xs font-semibold text-violet-600 group-hover:translate-x-1 transition-transform">
                  Ouvrir <ChevronRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Marché</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Entreprise</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant HT</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Avancement</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Alerte</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredMarkets.map((market) => (
                  <tr key={market.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-gray-900">{market.name}</p>
                        <p className="text-xs font-mono text-gray-400">{market.numeroMarche}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{market.entreprise}</td>
                    <td className="py-3 px-4">
                      <span className={cn('text-[10px] font-semibold px-2 py-1 rounded-full border', getStatusBadge(market.status))}>
                        {getStatusLabel(market.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">{formatNumber(market.montantInitialHT)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-16 bg-gray-100 rounded-full h-1.5">
                          <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${market.progressionPhysique}%` }}></div>
                        </div>
                        <span className="text-xs font-bold text-blue-600">{market.progressionPhysique}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {market.alerte !== 'Aucune' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                          <AlertTriangle size={10} /> {market.alerte}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button 
                        onClick={() => onSelectMarket(market.id)}
                        className="p-1.5 hover:bg-violet-50 text-violet-600 rounded-lg transition-colors"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
