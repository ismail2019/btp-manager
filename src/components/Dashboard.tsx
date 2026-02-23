import { TrendingUp, DollarSign, BarChart3, Receipt, Clock, ArrowUpRight, ArrowDownRight, Activity, FileSignature, AlertTriangle } from 'lucide-react';
import { currentProject, decomptes, bpuItems, avenants, ordresService } from '../data/mockData';
import { formatCurrency, formatNumber } from '../utils/format';

export function Dashboard() {
  const montantInitialTTC = currentProject.montantInitialHT * (1 + currentProject.tva / 100);
  const montantFactureTTC = decomptes.reduce((sum, d) => sum + d.montantTTC, 0);
  const tauxAvancement = Math.round((montantFactureTTC / montantInitialTTC) * 100);
  const nbDecomptes = decomptes.length;
  const montantAvenants = avenants.reduce((s, a) => s + a.montantHT, 0);

  const startDate = new Date(currentProject.startDate);
  const endDate = new Date(currentProject.endDate);
  const now = new Date();
  const totalDays = endDate.getTime() - startDate.getTime();
  const elapsedDays = now.getTime() - startDate.getTime();
  const tempsEcoule = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

  const totalBPU = bpuItems.reduce((sum, item) => sum + item.montantEstimatif, 0);

  const cards = [
    {
      label: 'Montant Marché TTC',
      value: formatCurrency(montantInitialTTC),
      icon: <DollarSign size={22} />,
      color: 'from-violet-500 to-purple-600',
      shadowColor: 'shadow-violet-200',
      sublabel: `HT: ${formatCurrency(currentProject.montantInitialHT)}`,
      trend: null,
    },
    {
      label: 'Montant Facturé TTC',
      value: formatCurrency(montantFactureTTC),
      icon: <TrendingUp size={22} />,
      color: 'from-blue-500 to-cyan-500',
      shadowColor: 'shadow-blue-200',
      sublabel: `Reste: ${formatCurrency(montantInitialTTC - montantFactureTTC)}`,
      trend: { value: '+12.5%', up: true },
    },
    {
      label: 'Taux d\'Avancement',
      value: `${tauxAvancement}%`,
      icon: <BarChart3 size={22} />,
      color: tauxAvancement >= 50 ? 'from-green-500 to-emerald-500' : 'from-amber-500 to-orange-500',
      shadowColor: tauxAvancement >= 50 ? 'shadow-green-200' : 'shadow-amber-200',
      sublabel: `Physique: ${tauxAvancement - 3}%`,
      trend: { value: '+4.2%', up: true },
      progress: tauxAvancement,
    },
    {
      label: 'Décomptes Émis',
      value: nbDecomptes.toString(),
      icon: <Receipt size={22} />,
      color: 'from-indigo-500 to-violet-500',
      shadowColor: 'shadow-indigo-200',
      sublabel: `${decomptes.filter(d => d.status === 'paye').length} payés · TVA ${currentProject.tva}%`,
      trend: null,
    },
    {
      label: 'Temps Écoulé',
      value: `${tempsEcoule}%`,
      icon: <Clock size={22} />,
      color: tempsEcoule > 70 ? 'from-red-500 to-rose-500' : 'from-teal-500 to-cyan-500',
      shadowColor: tempsEcoule > 70 ? 'shadow-red-200' : 'shadow-teal-200',
      sublabel: `Délai: ${currentProject.delaiMois} mois`,
      trend: tempsEcoule > tauxAvancement ? { value: 'Retard', up: false } : { value: 'À jour', up: true },
      progress: tempsEcoule,
    },
    {
      label: 'Montant BPU Estimatif',
      value: formatCurrency(totalBPU),
      icon: <Activity size={22} />,
      color: 'from-fuchsia-500 to-pink-500',
      shadowColor: 'shadow-fuchsia-200',
      sublabel: `${bpuItems.length} articles`,
      trend: null,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tableau de Bord</h2>
          <p className="text-sm text-gray-500 mt-1">{currentProject.name} — {currentProject.location}</p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="bg-violet-50 text-violet-700 font-semibold px-3 py-1.5 rounded-lg">
            Maître d'ouvrage: {currentProject.maitreOuvrage}
          </span>
          <span className="bg-blue-50 text-blue-700 font-semibold px-3 py-1.5 rounded-lg hidden md:block">
            Entreprise: {currentProject.entreprise}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card, i) => (
          <div
            key={i}
            className={`bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg transition-all duration-300 ${card.shadowColor} hover:border-gray-200`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`bg-gradient-to-br ${card.color} p-2.5 rounded-xl shadow-sm`}>
                <span className="text-white">{card.icon}</span>
              </div>
              {card.trend && (
                <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${card.trend.up ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                  {card.trend.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {card.trend.value}
                </span>
              )}
            </div>
            <div className="animate-count">
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
            <p className="text-xs text-gray-500 mt-1">{card.label}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{card.sublabel}</p>
            {card.progress !== undefined && (
              <div className="mt-3">
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className={`bg-gradient-to-r ${card.color} h-2 rounded-full transition-all duration-1000`}
                    style={{ width: `${card.progress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Avenants & OS Info Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
          <div className="flex items-center gap-2 mb-1">
            <FileSignature size={16} className="text-amber-600" />
            <span className="text-xs font-semibold text-amber-700">Avenants</span>
          </div>
          <p className="text-lg font-bold text-gray-900">{avenants.length} avenants</p>
          <p className="text-xs text-amber-600 font-medium">{formatCurrency(montantAvenants)}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200">
          <div className="flex items-center gap-2 mb-1">
            <Receipt size={16} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">Ordres de Service</span>
          </div>
          <p className="text-lg font-bold text-gray-900">{ordresService.length} OS émis</p>
          <p className="text-xs text-blue-600 font-medium">{ordresService.filter(o => o.delaiImpact > 0).reduce((s, o) => s + o.delaiImpact, 0)}j impact délai</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-green-600" />
            <span className="text-xs font-semibold text-green-700">Retenue de Garantie</span>
          </div>
          <p className="text-lg font-bold text-gray-900">10%</p>
          <p className="text-xs text-green-600 font-medium">{formatCurrency(decomptes.reduce((s, d) => s + d.retenue, 0))}</p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-4 border border-red-200">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={16} className="text-red-500" />
            <span className="text-xs font-semibold text-red-700">Pénalités</span>
          </div>
          <p className="text-lg font-bold text-gray-900">{formatCurrency(decomptes.reduce((s, d) => s + d.penalites, 0))}</p>
          <p className="text-xs text-red-500 font-medium">Retard: {tempsEcoule > tauxAvancement ? 'Oui' : 'Non'}</p>
        </div>
      </div>

      {/* Charts Removed */}

      {/* Derniers Décomptes */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Derniers Décomptes</h3>
            <p className="text-xs text-gray-500 mt-0.5">Historique des situations — TVA {currentProject.tva}%</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">N°</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Période</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Montant HT</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Montant TTC</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Retenue</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
              </tr>
            </thead>
            <tbody>
              {decomptes.map((d) => (
                <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-gray-900">DC-{String(d.numero).padStart(2, '0')}</td>
                  <td className="py-3 px-4 text-gray-600">{d.mois}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-violet-50 text-violet-600 capitalize">{d.type}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(d.montantHT)} DH</td>
                  <td className="py-3 px-4 text-right font-semibold text-blue-600">{formatNumber(d.montantTTC)} DH</td>
                  <td className="py-3 px-4 text-right text-gray-500 hidden md:table-cell">{formatNumber(d.retenue)} DH</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      d.status === 'paye' ? 'bg-green-50 text-green-600' :
                      d.status === 'valide' ? 'bg-blue-50 text-blue-600' :
                      'bg-amber-50 text-amber-600'
                    }`}>
                      {d.status === 'paye' ? '✓ Payé' : d.status === 'valide' ? '● Validé' : '○ Brouillon'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
