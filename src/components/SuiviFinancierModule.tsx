import { useState } from 'react';
import {
  DollarSign, Clock, Calendar, AlertTriangle,
  CheckCircle2, Target, ArrowUpRight,
  Download, Banknote, ShieldAlert, Percent, Wallet,
  CircleDollarSign, Timer, CalendarClock, Flag, Milestone
} from 'lucide-react';
import { currentProject, decomptes, avenants, ordresService } from '../data/mockData';
import { formatNumber, formatCurrency, formatDate } from '../utils/format';
import { cn } from '../utils/cn';

type ViewTab = 'financier' | 'delais' | 'tresorerie';

// Jalons du projet
const jalons = [
  { id: 1, libelle: 'OS de démarrage', datePrevue: '2024-01-15', dateReelle: '2024-01-15', status: 'termine' as const, pourcentage: 0 },
  { id: 2, libelle: 'Fin terrassement général', datePrevue: '2024-03-15', dateReelle: '2024-03-28', status: 'termine' as const, pourcentage: 10 },
  { id: 3, libelle: 'Fin fondations', datePrevue: '2024-05-30', dateReelle: '2024-06-15', status: 'termine' as const, pourcentage: 22 },
  { id: 4, libelle: 'Fin gros œuvre RDC', datePrevue: '2024-07-31', dateReelle: '2024-08-20', status: 'termine' as const, pourcentage: 35 },
  { id: 5, libelle: 'Fin structure R+2', datePrevue: '2024-10-31', dateReelle: '2024-11-18', status: 'termine' as const, pourcentage: 52 },
  { id: 6, libelle: 'Fin gros œuvre complet', datePrevue: '2025-02-28', dateReelle: null, status: 'en_cours' as const, pourcentage: 68 },
  { id: 7, libelle: 'Fin second œuvre', datePrevue: '2025-07-31', dateReelle: null, status: 'a_venir' as const, pourcentage: 85 },
  { id: 8, libelle: 'Fin travaux / Réception provisoire', datePrevue: '2025-10-31', dateReelle: null, status: 'a_venir' as const, pourcentage: 95 },
  { id: 9, libelle: 'Levée réserves + Réception définitive', datePrevue: '2025-12-31', dateReelle: null, status: 'a_venir' as const, pourcentage: 100 },
];

const engagementsFinanciers = [
  { label: 'Montant initial HT', value: 45000000, color: 'text-gray-900' },
  { label: 'Avenant N°1', value: 2800000, color: 'text-amber-600' },
  { label: 'Avenant N°2', value: 1200000, color: 'text-amber-600' },
  { label: 'Montant révisé HT', value: 49000000, color: 'text-violet-700' },
  { label: 'TVA 20%', value: 9800000, color: 'text-gray-500' },
  { label: 'Montant révisé TTC', value: 58800000, color: 'text-violet-900' },
];

export function SuiviFinancierModule() {
  const [activeView, setActiveView] = useState<ViewTab>('financier');
  const [selectedPeriod, setSelectedPeriod] = useState('2024');

  const montantInitialHT = currentProject.montantInitialHT;
  const totalAvenants = avenants.reduce((s, a) => s + a.montantHT, 0);
  const montantReviseHT = montantInitialHT + totalAvenants;
  const montantReviseTTC = montantReviseHT * 1.2;
  const totalFactureTTC = decomptes.reduce((s, d) => s + d.montantTTC, 0);
  const totalFactureHT = decomptes.reduce((s, d) => s + d.montantHT, 0);
  const totalPaye = decomptes.filter(d => d.status === 'paye').reduce((s, d) => s + d.montantTTC, 0);
  const totalRetenue = decomptes.reduce((s, d) => s + d.retenue, 0);
  const totalPenalites = decomptes.reduce((s, d) => s + d.penalites, 0);
  const totalAvance = decomptes.reduce((s, d) => s + d.avance, 0);
  const resteAFacturer = montantReviseTTC - totalFactureTTC;
  const tauxFacturation = Math.round((totalFactureTTC / montantReviseTTC) * 100);
  const tauxPaiement = Math.round((totalPaye / totalFactureTTC) * 100);

  // Délais
  const totalImpactDelai = ordresService.reduce((s, o) => s + o.delaiImpact, 0);
  const delaiInitialJours = currentProject.delaiMois * 30;
  const delaiContractuel = delaiInitialJours + totalImpactDelai;
  const dateDebut = new Date(currentProject.startDate);
  const dateFin = new Date(currentProject.endDate);
  const dateFinRevisee = new Date(dateFin.getTime() + totalImpactDelai * 24 * 60 * 60 * 1000);
  const now = new Date();
  const joursEcoules = Math.floor((now.getTime() - dateDebut.getTime()) / (1000 * 60 * 60 * 24));
  const joursRestants = Math.max(0, Math.floor((dateFinRevisee.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const tempsEcoule = Math.min(100, Math.round((joursEcoules / delaiContractuel) * 100));
  const avancementPhysique = 59; // Simulé
  const ecartTempsAvancement = tempsEcoule - avancementPhysique;

  // totalBPU removed - not used

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Suivi Financier & Délais</h2>
          <p className="text-sm text-gray-500 mt-1">
            Situation financière et délais d'exécution — Marché N° {currentProject.numeroMarche}
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          >
            <option value="2024">Année 2024</option>
            <option value="2025">Année 2025</option>
            <option value="all">Toute la période</option>
          </select>
          <button className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 text-sm font-medium">
            <Download size={16} />
            Exporter
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
        {[
          { id: 'financier' as ViewTab, label: 'Situation Financière', icon: <DollarSign size={16} /> },
          { id: 'delais' as ViewTab, label: 'Délais d\'Exécution', icon: <Clock size={16} /> },
          { id: 'tresorerie' as ViewTab, label: 'Trésorerie & Cash-flow', icon: <Wallet size={16} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
              activeView === tab.id
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
            )}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* =============== VUE FINANCIÈRE =============== */}
      {activeView === 'financier' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
                  <CircleDollarSign size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Montant Marché Révisé TTC</p>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900">{formatCurrency(montantReviseTTC)}</p>
              <p className="text-xs text-gray-400 mt-1">HT: {formatCurrency(montantReviseHT)}</p>
              <div className="flex items-center gap-1 mt-2">
                <ArrowUpRight size={12} className="text-amber-500" />
                <span className="text-[10px] text-amber-600 font-medium">+{formatCurrency(totalAvenants)} avenants</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-sm">
                  <Banknote size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Total Facturé TTC</p>
                </div>
              </div>
              <p className="text-2xl font-black text-gray-900">{formatCurrency(totalFactureTTC)}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{ width: `${tauxFacturation}%` }} />
                </div>
                <span className="text-xs font-bold text-blue-600">{tauxFacturation}%</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Reste: {formatCurrency(resteAFacturer)}</p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-sm">
                  <CheckCircle2 size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Total Payé</p>
                </div>
              </div>
              <p className="text-2xl font-black text-green-600">{formatCurrency(totalPaye)}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{ width: `${tauxPaiement}%` }} />
                </div>
                <span className="text-xs font-bold text-green-600">{tauxPaiement}%</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Encours: {formatCurrency(totalFactureTTC - totalPaye)}</p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-sm">
                  <ShieldAlert size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Retenue Garantie</p>
                </div>
              </div>
              <p className="text-2xl font-black text-amber-600">{formatCurrency(totalRetenue)}</p>
              <p className="text-xs text-gray-400 mt-1">10% du montant HT</p>
              {totalPenalites > 0 && (
                <div className="flex items-center gap-1 mt-2">
                  <AlertTriangle size={12} className="text-red-500" />
                  <span className="text-[10px] text-red-600 font-medium">Pénalités: {formatCurrency(totalPenalites)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Engagement financier détaillé */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Target size={16} className="text-violet-500" />
                Engagement Financier
              </h3>
              <div className="space-y-3">
                {engagementsFinanciers.map((item, idx) => (
                  <div key={idx} className={cn(
                    'flex justify-between items-center py-2',
                    idx === 3 && 'border-t-2 border-violet-200 pt-3',
                    idx === 5 && 'border-t-2 border-violet-300 pt-3 bg-violet-50 -mx-2 px-2 rounded-xl'
                  )}>
                    <span className={cn('text-sm', idx < 3 ? 'text-gray-600' : 'font-semibold text-gray-700')}>{item.label}</span>
                    <span className={cn('text-sm font-bold tabular-nums', item.color)}>
                      {item.label.includes('Avenant') ? '+' : ''}{formatNumber(item.value)} DH
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Avance forfaitaire</span>
                  <span className="font-semibold text-blue-600">{formatNumber(totalAvance)} DH</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Retenue garantie cumulée</span>
                  <span className="font-semibold text-amber-600">{formatNumber(totalRetenue)} DH</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Pénalités cumulées</span>
                  <span className="font-semibold text-red-600">{formatNumber(totalPenalites)} DH</span>
                </div>
              </div>
            </div>

            {/* Charts Removed */}
          </div>

          {/* Tableau récapitulatif décomptes */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Banknote size={16} className="text-violet-500" />
                Récapitulatif des Décomptes
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">N°</th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Période</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant HT</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">TVA</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">TTC</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Retenue</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Pénalités</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Avance</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Net à payer</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {decomptes.map(d => {
                    const tva = d.montantTTC - d.montantHT;
                    const net = d.montantTTC - d.retenue - d.penalites - d.avance;
                    return (
                      <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-900">DC-{String(d.numero).padStart(2, '0')}</td>
                        <td className="py-3 px-4 text-gray-600">{d.mois}</td>
                        <td className="py-3 px-4 text-right font-medium">{formatNumber(d.montantHT)}</td>
                        <td className="py-3 px-4 text-right text-gray-500">{formatNumber(tva)}</td>
                        <td className="py-3 px-4 text-right font-bold text-blue-600">{formatNumber(d.montantTTC)}</td>
                        <td className="py-3 px-4 text-right text-amber-600">-{formatNumber(d.retenue)}</td>
                        <td className="py-3 px-4 text-right text-red-600">{d.penalites > 0 ? `-${formatNumber(d.penalites)}` : '-'}</td>
                        <td className="py-3 px-4 text-right text-blue-500">{d.avance > 0 ? `-${formatNumber(d.avance)}` : '-'}</td>
                        <td className="py-3 px-4 text-right font-black text-violet-700">{formatNumber(net)}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full',
                            d.status === 'paye' ? 'bg-green-50 text-green-600' :
                            d.status === 'valide' ? 'bg-blue-50 text-blue-600' :
                            'bg-amber-50 text-amber-600'
                          )}>
                            {d.status === 'paye' ? '✓ Payé' : d.status === 'valide' ? '● Validé' : '○ Brouillon'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-gradient-to-r from-violet-50 to-blue-50 border-t-2 border-violet-200">
                    <td colSpan={2} className="py-4 px-4 font-bold text-gray-700 text-xs uppercase">Totaux</td>
                    <td className="py-4 px-4 text-right font-bold">{formatNumber(totalFactureHT)}</td>
                    <td className="py-4 px-4 text-right font-bold text-gray-500">{formatNumber(totalFactureTTC - totalFactureHT)}</td>
                    <td className="py-4 px-4 text-right font-bold text-blue-700">{formatNumber(totalFactureTTC)}</td>
                    <td className="py-4 px-4 text-right font-bold text-amber-600">-{formatNumber(totalRetenue)}</td>
                    <td className="py-4 px-4 text-right font-bold text-red-600">{totalPenalites > 0 ? `-${formatNumber(totalPenalites)}` : '-'}</td>
                    <td className="py-4 px-4 text-right font-bold text-blue-500">-{formatNumber(totalAvance)}</td>
                    <td className="py-4 px-4 text-right font-black text-lg text-violet-700">
                      {formatNumber(totalFactureTTC - totalRetenue - totalPenalites - totalAvance)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =============== VUE DÉLAIS =============== */}
      {activeView === 'delais' && (
        <div className="space-y-6">
          {/* KPI Délais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={16} className="text-violet-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Date Début</p>
              </div>
              <p className="text-lg font-bold text-gray-900">{formatDate(currentProject.startDate)}</p>
              <p className="text-[10px] text-gray-400 mt-1">OS N°1</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <CalendarClock size={16} className="text-blue-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Date Fin Contractuelle</p>
              </div>
              <p className="text-lg font-bold text-gray-900">{formatDate(currentProject.endDate)}</p>
              <p className="text-[10px] text-gray-400 mt-1">Délai initial: {currentProject.delaiMois} mois</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Flag size={16} className="text-amber-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Date Fin Révisée</p>
              </div>
              <p className="text-lg font-bold text-amber-600">{formatDate(dateFinRevisee.toISOString().split('T')[0])}</p>
              <p className="text-[10px] text-amber-500 mt-1">+{totalImpactDelai} jours d'impact OS</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Timer size={16} className="text-green-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Jours Écoulés</p>
              </div>
              <p className="text-lg font-bold text-gray-900">{joursEcoules} j</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className={cn('h-2 rounded-full', tempsEcoule > 80 ? 'bg-red-500' : 'bg-blue-500')} style={{ width: `${tempsEcoule}%` }} />
                </div>
                <span className="text-xs font-bold text-blue-600">{tempsEcoule}%</span>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={16} className={joursRestants < 180 ? 'text-red-500' : 'text-green-500'} />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Jours Restants</p>
              </div>
              <p className={cn('text-lg font-bold', joursRestants < 180 ? 'text-red-600' : 'text-green-600')}>{joursRestants} j</p>
              <p className="text-[10px] text-gray-400 mt-1">≈ {Math.ceil(joursRestants / 30)} mois</p>
            </div>
          </div>

          {/* Alerte retard */}
          {ecartTempsAvancement > 5 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={24} className="text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-red-800 text-sm">Alerte Retard Détecté</h4>
                <p className="text-sm text-red-600 mt-1">
                  L'avancement physique ({avancementPhysique}%) est inférieur au temps écoulé ({tempsEcoule}%).
                  Écart de <strong>{ecartTempsAvancement} points</strong>. Risque de pénalités de retard (1/1000 par jour = {formatNumber(montantInitialHT / 1000)} DH/jour).
                </p>
                <div className="mt-3 flex gap-3">
                  <div className="bg-white rounded-lg px-3 py-1.5 text-xs border border-red-200">
                    <span className="text-red-500 font-medium">Pénalité estimée: </span>
                    <span className="font-bold text-red-700">{formatNumber((montantInitialHT / 1000) * Math.max(0, ecartTempsAvancement))} DH</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Courbe Temps vs Avancement Removed */}

          {/* Planning Jalons */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <Milestone size={16} className="text-violet-500" />
              Planning des Jalons
            </h3>
            <div className="relative">
              {/* Timeline bar */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              <div className="space-y-6">
                {jalons.map((jalon) => {
                  const isLate = jalon.dateReelle && new Date(jalon.dateReelle) > new Date(jalon.datePrevue);
                  const retardJours = jalon.dateReelle
                    ? Math.max(0, Math.floor((new Date(jalon.dateReelle).getTime() - new Date(jalon.datePrevue).getTime()) / (1000 * 60 * 60 * 24)))
                    : 0;
                  return (
                    <div key={jalon.id} className="relative flex items-start gap-4 pl-12">
                      {/* Dot */}
                      <div className={cn(
                        'absolute left-3.5 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                        jalon.status === 'termine' ? 'bg-green-500 border-green-500' :
                        jalon.status === 'en_cours' ? 'bg-blue-500 border-blue-500 animate-pulse' :
                        'bg-white border-gray-300'
                      )}>
                        {jalon.status === 'termine' && <CheckCircle2 size={10} className="text-white" />}
                        {jalon.status === 'en_cours' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>

                      <div className={cn(
                        'flex-1 bg-gray-50 rounded-xl p-4 border',
                        jalon.status === 'termine' ? 'border-green-100' :
                        jalon.status === 'en_cours' ? 'border-blue-200 bg-blue-50' :
                        'border-gray-100'
                      )}>
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div>
                            <h4 className="font-semibold text-sm text-gray-900">{jalon.libelle}</h4>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Calendar size={10} />
                                Prévu: {formatDate(jalon.datePrevue)}
                              </span>
                              {jalon.dateReelle && (
                                <span className={cn('text-xs flex items-center gap-1', isLate ? 'text-red-500' : 'text-green-500')}>
                                  <Calendar size={10} />
                                  Réel: {formatDate(jalon.dateReelle)}
                                </span>
                              )}
                              {retardJours > 0 && (
                                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                                  +{retardJours}j retard
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              'text-xs font-semibold px-2.5 py-1 rounded-full',
                              jalon.status === 'termine' ? 'bg-green-50 text-green-600' :
                              jalon.status === 'en_cours' ? 'bg-blue-100 text-blue-600' :
                              'bg-gray-100 text-gray-500'
                            )}>
                              {jalon.status === 'termine' ? '✓ Terminé' : jalon.status === 'en_cours' ? '● En cours' : '○ À venir'}
                            </span>
                            <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                              {jalon.pourcentage}%
                            </span>
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div className="mt-3 flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                            <div className={cn(
                              'h-1.5 rounded-full transition-all',
                              jalon.status === 'termine' ? 'bg-green-500' :
                              jalon.status === 'en_cours' ? 'bg-blue-500' : 'bg-gray-300'
                            )} style={{ width: jalon.status === 'termine' ? '100%' : jalon.status === 'en_cours' ? '60%' : '0%' }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =============== VUE TRÉSORERIE =============== */}
      {activeView === 'tresorerie' && (
        <div className="space-y-6">
          {/* KPI Trésorerie */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Banknote size={16} className="text-green-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Total Encaissé</p>
              </div>
              <p className="text-2xl font-black text-green-600">{formatCurrency(totalPaye)}</p>
              <p className="text-xs text-gray-400 mt-1">{decomptes.filter(d => d.status === 'paye').length} décomptes payés</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={16} className="text-amber-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">En Attente Paiement</p>
              </div>
              <p className="text-2xl font-black text-amber-600">{formatCurrency(totalFactureTTC - totalPaye)}</p>
              <p className="text-xs text-gray-400 mt-1">{decomptes.filter(d => d.status !== 'paye').length} décomptes en attente</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <ShieldAlert size={16} className="text-violet-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Retenues Bloquées</p>
              </div>
              <p className="text-2xl font-black text-violet-600">{formatCurrency(totalRetenue)}</p>
              <p className="text-xs text-gray-400 mt-1">Libérable après réception définitive</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Percent size={16} className="text-blue-500" />
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Taux Recouvrement</p>
              </div>
              <p className="text-2xl font-black text-blue-600">{tauxPaiement}%</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{ width: `${tauxPaiement}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Graphique trésorerie Removed */}

          {/* Tableau créances */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <DollarSign size={16} className="text-violet-500" />
                État des Créances
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Décompte</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant TTC</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Retenue</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Net</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Payé</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Reste</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Délai Paiement</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {decomptes.map(d => {
                    const net = d.montantTTC - d.retenue - d.penalites - d.avance;
                    const isPaye = d.status === 'paye';
                    const reste = isPaye ? 0 : net;
                    const delaiPaiement = isPaye ? '45 jours' : d.status === 'valide' ? 'En cours' : 'Non soumis';
                    return (
                      <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <div>
                            <span className="font-semibold text-gray-900">DC-{String(d.numero).padStart(2, '0')}</span>
                            <p className="text-[10px] text-gray-400">{d.mois}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-medium">{formatNumber(d.montantTTC)}</td>
                        <td className="py-3 px-4 text-right text-amber-600">-{formatNumber(d.retenue)}</td>
                        <td className="py-3 px-4 text-right font-bold text-violet-700">{formatNumber(net)}</td>
                        <td className="py-3 px-4 text-right font-bold text-green-600">{isPaye ? formatNumber(net) : '-'}</td>
                        <td className="py-3 px-4 text-right font-bold text-red-600">{reste > 0 ? formatNumber(reste) : '-'}</td>
                        <td className="py-3 px-4 text-center text-xs text-gray-500">{delaiPaiement}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full',
                            isPaye ? 'bg-green-50 text-green-600' :
                            d.status === 'valide' ? 'bg-amber-50 text-amber-600' :
                            'bg-gray-100 text-gray-500'
                          )}>
                            {isPaye ? '✓ Encaissé' : d.status === 'valide' ? '⏳ En attente' : '○ Non soumis'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
