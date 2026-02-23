import { useState, useMemo } from 'react';
import {
  FileText, Download, Printer, Calendar, Filter, ChevronDown,
  BarChart3, TrendingUp, Building2, Banknote,
  AlertTriangle, FileSpreadsheet, ClipboardList, Eye, Plus,
  PieChart as PieChartIcon, Table, Users, Shield, Briefcase, Receipt
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  Legend
} from 'recharts';
import * as XLSX from 'xlsx';
import { currentProject, decomptes, bpuItems, avenants, ordresService, metrePages, etatsLieux } from '../data/mockData';
import { marketsList } from '../data/marketsData';
import { formatNumber, formatCurrency, formatDate } from '../utils/format';
import { cn } from '../utils/cn';

type ReportScope = 'market' | 'portfolio';
interface RapportsModuleProps {
  scope?: ReportScope;
}

type ReportType = 'mensuel' | 'financier' | 'avancement' | 'decompte' | 'bpu' | 'custom';

interface ReportTemplate {
  id: string;
  type: ReportType;
  nom: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  sections: string[];
  derniereGeneration?: string;
  frequence: string;
}

const reportTemplates: ReportTemplate[] = [
  {
    id: 'R001', type: 'mensuel', nom: 'Rapport Mensuel de Chantier',
    description: 'Rapport complet d\'avancement mensuel avec situation financière, délais et photos',
    icon: <Calendar size={22} />, color: 'from-violet-500 to-purple-600',
    sections: ['Données projet', 'Avancement physique', 'Situation financière', 'Délais', 'Problèmes & Risques', 'Planning'],
    derniereGeneration: '2024-12-31', frequence: 'Mensuel'
  },
  {
    id: 'R002', type: 'financier', nom: 'Rapport Financier Détaillé',
    description: 'Situation financière complète avec décomptes, retenues, pénalités et projections',
    icon: <Banknote size={22} />, color: 'from-blue-500 to-cyan-500',
    sections: ['Récapitulatif financier', 'Décomptes', 'Retenues', 'Pénalités', 'Avenants', 'Projections'],
    derniereGeneration: '2024-12-15', frequence: 'Trimestriel'
  },
  {
    id: 'R003', type: 'avancement', nom: 'Rapport d\'Avancement Physique',
    description: 'État d\'avancement par lot, bâtiment et niveau avec taux de réalisation',
    icon: <BarChart3 size={22} />, color: 'from-green-500 to-emerald-500',
    sections: ['Avancement global', 'Par lot', 'Par bâtiment', 'Par niveau', 'Courbe S', 'Prévisions'],
    derniereGeneration: '2024-12-28', frequence: 'Hebdomadaire'
  },
  {
    id: 'R004', type: 'decompte', nom: 'État des Décomptes & Paiements',
    description: 'Historique complet des décomptes avec statuts de paiement et créances',
    icon: <Receipt size={22} />, color: 'from-amber-500 to-orange-500',
    sections: ['Liste décomptes', 'Montants cumulés', 'Retenues', 'État créances', 'Délais paiement'],
    derniereGeneration: '2024-12-31', frequence: 'Mensuel'
  },
  {
    id: 'R005', type: 'bpu', nom: 'Rapport BPU & Consommation',
    description: 'Analyse de consommation du BPU avec écarts quantités et montants',
    icon: <FileSpreadsheet size={22} />, color: 'from-rose-500 to-pink-500',
    sections: ['Articles BPU', 'Quantités prévues vs réalisées', 'Écarts', 'Articles critiques'],
    derniereGeneration: '2024-11-30', frequence: 'Mensuel'
  },
  {
    id: 'R006', type: 'custom', nom: 'Rapport Personnalisé',
    description: 'Créez un rapport sur mesure en sélectionnant les sections souhaitées',
    icon: <ClipboardList size={22} />, color: 'from-indigo-500 to-violet-500',
    sections: ['Personnalisable'],
    frequence: 'À la demande'
  },
];

// Rapports générés récemment
const rapportsGeneres = [
  { id: 'RG001', nom: 'Rapport Mensuel — Décembre 2024', type: 'mensuel' as ReportType, date: '2024-12-31', taille: '4.2 MB', format: 'PDF', auteur: 'Ing. Youssef' },
  { id: 'RG002', nom: 'Situation Financière Q4 2024', type: 'financier' as ReportType, date: '2024-12-15', taille: '2.8 MB', format: 'PDF', auteur: 'Ing. Youssef' },
  { id: 'RG003', nom: 'Avancement Semaine 52', type: 'avancement' as ReportType, date: '2024-12-28', taille: '1.5 MB', format: 'PDF', auteur: 'Chef chantier' },
  { id: 'RG004', nom: 'État Décomptes DC-01 à DC-04', type: 'decompte' as ReportType, date: '2024-12-31', taille: '3.1 MB', format: 'Excel', auteur: 'Ing. Youssef' },
  { id: 'RG005', nom: 'Rapport Mensuel — Novembre 2024', type: 'mensuel' as ReportType, date: '2024-11-30', taille: '3.9 MB', format: 'PDF', auteur: 'Ing. Youssef' },
  { id: 'RG006', nom: 'Analyse BPU — Novembre 2024', type: 'bpu' as ReportType, date: '2024-11-30', taille: '2.1 MB', format: 'Excel', auteur: 'Métreur' },
  { id: 'RG007', nom: 'Rapport Mensuel — Octobre 2024', type: 'mensuel' as ReportType, date: '2024-10-31', taille: '4.0 MB', format: 'PDF', auteur: 'Ing. Youssef' },
  { id: 'RG008', nom: 'Situation Financière Q3 2024', type: 'financier' as ReportType, date: '2024-09-30', taille: '2.5 MB', format: 'PDF', auteur: 'Ing. Youssef' },
];

// Données radar avancement par lot
const radarData = [
  { lot: 'Terrassement', avancement: 92, prevu: 100 },
  { lot: 'Fondations', avancement: 88, prevu: 95 },
  { lot: 'Structure', avancement: 65, prevu: 78 },
  { lot: 'Maçonnerie', avancement: 52, prevu: 65 },
  { lot: 'Enduits', avancement: 35, prevu: 50 },
  { lot: 'Étanchéité', avancement: 45, prevu: 55 },
  { lot: 'Revêtements', avancement: 30, prevu: 45 },
  { lot: 'Menuiserie', avancement: 40, prevu: 50 },
  { lot: 'Peinture', avancement: 28, prevu: 40 },
  { lot: 'Plomberie', avancement: 35, prevu: 45 },
  { lot: 'Électricité', avancement: 32, prevu: 42 },
  { lot: 'VRD', avancement: 20, prevu: 30 },
];

// Dépenses par trimestre
const depensesTrimestrielles = [
  { trimestre: 'T1 2024', prevu: 7200000, reel: 5970000 },
  { trimestre: 'T2 2024', prevu: 10800000, reel: 9770000 },
  { trimestre: 'T3 2024', prevu: 9900000, reel: 10255000 },
  { trimestre: 'T4 2024', prevu: 10800000, reel: 12805000 },
];

// Risques projet
const risques = [
  { id: 1, libelle: 'Retard de paiement des décomptes', niveau: 'élevé' as const, impact: 'Trésorerie entreprise', action: 'Relance maître d\'ouvrage' },
  { id: 2, libelle: 'Écart avancement vs temps écoulé', niveau: 'moyen' as const, impact: 'Pénalités de retard', action: 'Renforcement des équipes' },
  { id: 3, libelle: 'Dépassement quantités maçonnerie', niveau: 'faible' as const, impact: 'Avenant nécessaire', action: 'Suivi métré renforcé' },
  { id: 4, libelle: 'Approvisionnement acier et ciment', niveau: 'moyen' as const, impact: 'Arrêt de chantier', action: 'Stock de sécurité' },
];

const typeColors: Record<ReportType, { bg: string; text: string }> = {
  mensuel: { bg: 'bg-violet-50', text: 'text-violet-600' },
  financier: { bg: 'bg-blue-50', text: 'text-blue-600' },
  avancement: { bg: 'bg-green-50', text: 'text-green-600' },
  decompte: { bg: 'bg-amber-50', text: 'text-amber-600' },
  bpu: { bg: 'bg-rose-50', text: 'text-rose-600' },
  custom: { bg: 'bg-indigo-50', text: 'text-indigo-600' },
};

export function RapportsModule({ scope = 'market' }: RapportsModuleProps) {
  const [activeView, setActiveView] = useState<'templates' | 'generes' | 'preview'>('templates');
  const [selectedReportId, setSelectedReport] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<ReportType | 'all'>('all');
  const [previewTemplateId, setPreviewTemplate] = useState<string | null>(null);
  const [selectedMarketId, setSelectedMarketId] = useState<string>('all');

  const isPortfolio = scope === 'portfolio';

  const handleMarketSelection = (value: string) => {
    setSelectedMarketId(value);
  };

  const portfolioContext = useMemo(() => {
    if (!isPortfolio) {
      return {
        project: currentProject,
        decomptes: decomptes,
        avenants: avenants,
        ordres: ordresService
      };
    }

    const selectedMarkets = selectedMarketId === 'all'
      ? marketsList
      : marketsList.filter((m) => m.id === selectedMarketId);

    const montantInitialHT = selectedMarkets.reduce((sum, m) => sum + m.montantInitialHT, 0);

    const earliestStart = selectedMarkets.reduce((min, m) => min < m.startDate ? min : m.startDate, selectedMarkets[0]?.startDate || currentProject.startDate);
    const latestEnd = selectedMarkets.reduce((max, m) => max > m.endDate ? max : m.endDate, selectedMarkets[0]?.endDate || currentProject.endDate);

    const project = {
      ...currentProject,
      name: selectedMarketId === 'all' ? 'Portefeuille Marchés' : selectedMarkets[0]?.name || currentProject.name,
      numeroMarche: selectedMarketId === 'all' ? 'DG-PORTFOLIO' : selectedMarkets[0]?.numeroMarche || currentProject.numeroMarche,
      maitreOuvrage: selectedMarketId === 'all' ? 'Direction Générale' : selectedMarkets[0]?.maitreOuvrage || currentProject.maitreOuvrage,
      maitreOeuvre: selectedMarketId === 'all' ? 'Cellule Technique' : selectedMarkets[0]?.maitreOeuvre || currentProject.maitreOeuvre,
      entreprise: selectedMarketId === 'all' ? 'Entreprise BTP (Multi-chantiers)' : selectedMarkets[0]?.entreprise || currentProject.entreprise,
      location: selectedMarketId === 'all' ? 'Maroc (multi-régions)' : selectedMarkets[0]?.location || currentProject.location,
      region: selectedMarketId === 'all' ? 'National' : selectedMarkets[0]?.region || currentProject.region,
      startDate: earliestStart,
      endDate: latestEnd,
      montantInitialHT,
      tva: 20,
    };

    const portfolioDecomptes = selectedMarkets.map((m, idx) => {
      const montantTTC = m.montantInitialHT * 1.2 * (m.progressionFinanciere / 100);
      const montantHT = montantTTC / 1.2;
      return {
        id: `PF-${m.id}`,
        numero: idx + 1,
        mois: m.name,
        type: 'provisoire' as const,
        dateCreation: new Date().toISOString().split('T')[0],
        montantHT,
        montantTTC,
        status: m.progressionFinanciere >= 100 ? 'paye' as const : 'valide' as const,
        items: [],
        retenue: montantTTC * 0.1,
        penalites: 0,
        avance: 0
      };
    });

    return {
      project,
      decomptes: portfolioDecomptes,
      avenants: [],
      ordres: []
    };
  }, [isPortfolio, selectedMarketId]);

  const reportProject = portfolioContext.project;
  const reportDecomptes = portfolioContext.decomptes;
  const reportAvenants = portfolioContext.avenants;
  const reportOrdres = portfolioContext.ordres;

  const selectedDecomptes = isPortfolio ? reportDecomptes : decomptes;
  const selectedAvenants = isPortfolio ? reportAvenants : avenants;
  const selectedOrdres = isPortfolio ? reportOrdres : ordresService;
  const selectedProject = isPortfolio ? reportProject : currentProject;

  const selectedTemplate = useMemo(() => 
    reportTemplates.find(t => t.id === previewTemplateId) || reportTemplates[0], 
  [previewTemplateId]);

  const selectedReport = useMemo(() => 
    rapportsGeneres.find(r => r.id === selectedReportId),
  [selectedReportId]);

  const reportTitle = activeView === 'preview' && selectedReportId 
    ? selectedReport?.nom 
    : selectedTemplate.nom;

  const reportDate = activeView === 'preview' && selectedReportId 
    ? formatDate(selectedReport?.date || new Date().toISOString()) 
    : formatDate(new Date().toISOString());

  // Dynamic Pie Data from Decomptes
  const pieData = useMemo(() => {
    const paye = selectedDecomptes.filter(d => d.status === 'paye').reduce((s, d) => s + d.montantTTC, 0);
    const valide = selectedDecomptes.filter(d => d.status === 'valide').reduce((s, d) => s + d.montantTTC, 0);
    const brouillon = selectedDecomptes.filter(d => d.status === 'brouillon' || (d as any).status === 'provisoire').reduce((s, d) => s + d.montantTTC, 0);
    
    return [
      { name: 'Payé', value: paye, color: '#22c55e' },
      { name: 'Validé', value: valide, color: '#3b82f6' },
      { name: 'Brouillon', value: brouillon, color: '#f59e0b' },
    ].filter(d => d.value > 0);
  }, [selectedDecomptes]);

  const totalFactureHT = selectedDecomptes.reduce((s, d) => s + d.montantHT, 0);
  const totalFactureTTC = selectedDecomptes.reduce((s, d) => s + d.montantTTC, 0);
  const totalPaye = selectedDecomptes.filter(d => d.status === 'paye').reduce((s, d) => s + d.montantTTC, 0);
  const totalRetenue = selectedDecomptes.reduce((s, d) => s + d.retenue, 0);
  const totalPenalites = selectedDecomptes.reduce((s, d) => s + d.penalites, 0);
  const totalAvenants = selectedAvenants.reduce((s, a) => s + a.montantHT, 0);
  const montantReviseHT = selectedProject.montantInitialHT + totalAvenants;
  const tauxAvancement = Math.round((totalFactureTTC / (montantReviseHT * 1.2)) * 100);

  const joursEcoules = Math.floor((new Date().getTime() - new Date(selectedProject.startDate).getTime()) / (1000 * 60 * 60 * 24));
  const totalImpactDelai = selectedOrdres.reduce((s, o) => s + o.delaiImpact, 0);
  const delaiContractuel = selectedProject.delaiMois * 30 + totalImpactDelai;
  const tempsEcoule = Math.min(100, Math.round((joursEcoules / delaiContractuel) * 100));

  const filteredRapports = useMemo(() => {
    if (filterType === 'all') return rapportsGeneres;
    return rapportsGeneres.filter(r => r.type === filterType);
  }, [filterType]);

  const handleGenerateReport = (templateId: string) => {
    setPreviewTemplate(templateId);
    setSelectedReport(null); // Clear selected report to show template preview
    setActiveView('preview');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const syntheseData = [
      { Paramètre: 'Projet', Valeur: selectedProject.name },
      { Paramètre: 'N° Marché', Valeur: selectedProject.numeroMarche },
      { Paramètre: 'Maître d\'Ouvrage', Valeur: selectedProject.maitreOuvrage },
      { Paramètre: 'Montant Révisé HT (DH)', Valeur: montantReviseHT },
      { Paramètre: 'Total Facturé HT (DH)', Valeur: totalFactureHT },
      { Paramètre: 'Total Facturé TTC (DH)', Valeur: totalFactureTTC },
      { Paramètre: 'Total Payé TTC (DH)', Valeur: totalPaye },
      { Paramètre: 'Retenues de Garantie (DH)', Valeur: totalRetenue },
      { Paramètre: 'Pénalités (DH)', Valeur: totalPenalites },
      { Paramètre: 'Avancement Financier (%)', Valeur: tauxAvancement },
      { Paramètre: 'Temps Écoulé (%)', Valeur: tempsEcoule }
    ];

    const decomptesData = selectedDecomptes.map(d => ({
      'N° Décompte': `DC-${String(d.numero).padStart(2, '0')}`,
      'Période': d.mois,
      'Montant HT (DH)': d.montantHT,
      'Montant TTC (DH)': d.montantTTC,
      'Retenue Garantie (DH)': d.retenue,
      'Pénalités (DH)': d.penalites,
      'Avance (DH)': d.avance,
      'Net à Payer (DH)': d.montantTTC - d.retenue - d.penalites - d.avance,
      'Statut': d.status === 'paye' ? 'Payé' : d.status === 'valide' ? 'Validé' : 'Brouillon'
    }));

    const risquesData = risques.map(r => ({
      'Risque': r.libelle,
      'Niveau': r.niveau.toUpperCase(),
      'Impact': r.impact,
      'Action Requise': r.action
    }));

    const wb = XLSX.utils.book_new();
    
    const ws1 = XLSX.utils.json_to_sheet(syntheseData);
    XLSX.utils.book_append_sheet(wb, ws1, "Synthèse");
    
    const ws2 = XLSX.utils.json_to_sheet(decomptesData);
    XLSX.utils.book_append_sheet(wb, ws2, "État des Décomptes");
    
    const ws3 = XLSX.utils.json_to_sheet(risquesData);
    XLSX.utils.book_append_sheet(wb, ws3, "Risques & Alertes");
    
    XLSX.writeFile(wb, `Rapport_${selectedProject.numeroMarche}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Système de Rapports</h2>
          <p className="text-sm text-gray-500 mt-1">
            {isPortfolio ? 'Rapports Direction Générale (multi-marchés)' : `Rapports du marché — ${selectedProject.numeroMarche}`}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {isPortfolio && (
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
              <Filter size={14} className="text-gray-400" />
              <select
                value={selectedMarketId}
                onChange={(e) => handleMarketSelection(e.target.value)}
                className="text-sm bg-transparent outline-none"
              >
                <option value="all">Rapport général (tous marchés)</option>
                {marketsList.map((market) => (
                  <option key={market.id} value={market.id}>{market.name}</option>
                ))}
              </select>
            </div>
          )}
          <button 
            onClick={handlePrint}
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 text-sm font-medium"
          >
            <Printer size={16} />
            Imprimer
          </button>
          <button
            onClick={() => setActiveView('templates')}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md shadow-violet-200 hover:shadow-lg transition-all text-sm font-semibold"
          >
            <Plus size={16} />
            Nouveau Rapport
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit print:hidden">
        {[
          { id: 'templates' as const, label: 'Modèles de Rapports', icon: <FileText size={16} /> },
          { id: 'generes' as const, label: 'Rapports Générés', icon: <ClipboardList size={16} /> },
          { id: 'preview' as const, label: 'Aperçu Rapport', icon: <Eye size={16} /> },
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

      {/* ============ TEMPLATES ============ */}
      {activeView === 'templates' && (
        <div className="space-y-6">
          {/* Stats rapides */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
              <p className="text-3xl font-black text-violet-600">{rapportsGeneres.length}</p>
              <p className="text-xs text-gray-500 mt-1">Rapports générés</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
              <p className="text-3xl font-black text-blue-600">{reportTemplates.length}</p>
              <p className="text-xs text-gray-500 mt-1">Modèles disponibles</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
              <p className="text-3xl font-black text-green-600">{rapportsGeneres.filter(r => r.format === 'PDF').length}</p>
              <p className="text-xs text-gray-500 mt-1">Rapports PDF</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
              <p className="text-3xl font-black text-amber-600">{rapportsGeneres.filter(r => r.format === 'Excel').length}</p>
              <p className="text-xs text-gray-500 mt-1">Rapports Excel</p>
            </div>
          </div>

          {/* Template Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {reportTemplates.map((template) => (
              <div key={template.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all group overflow-hidden">
                <div className={cn('bg-gradient-to-br p-5 text-white', template.color)}>
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      {template.icon}
                    </div>
                    <span className="text-xs font-medium bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-sm">{template.frequence}</span>
                  </div>
                  <h3 className="text-lg font-bold mt-4">{template.nom}</h3>
                  <p className="text-sm text-white/70 mt-1 leading-snug">{template.description}</p>
                </div>
                <div className="p-5">
                  <div className="mb-4">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Sections incluses</p>
                    <div className="flex flex-wrap gap-1.5">
                      {template.sections.map((section, idx) => (
                        <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{section}</span>
                      ))}
                    </div>
                  </div>
                  {template.derniereGeneration && (
                    <p className="text-[10px] text-gray-400 mb-3 flex items-center gap-1">
                      <Calendar size={10} />
                      Dernière génération: {formatDate(template.derniereGeneration)}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleGenerateReport(template.id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-violet-200 hover:shadow-lg transition-all"
                    >
                      <FileText size={14} />
                      Générer
                    </button>
                    <button className="inline-flex items-center justify-center bg-gray-100 text-gray-600 px-3 py-2.5 rounded-xl hover:bg-gray-200 transition-colors">
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============ RAPPORTS GÉNÉRÉS ============ */}
      {activeView === 'generes' && (
        <div className="space-y-6">
          {/* Filter */}
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as ReportType | 'all')}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 appearance-none bg-white"
              >
                <option value="all">Tous les types</option>
                <option value="mensuel">Rapports Mensuels</option>
                <option value="financier">Rapports Financiers</option>
                <option value="avancement">Rapports Avancement</option>
                <option value="decompte">États Décomptes</option>
                <option value="bpu">Rapports BPU</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Reports Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-sm font-semibold text-gray-900">{filteredRapports.length} rapport(s) trouvé(s)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Rapport</th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Format</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Taille</th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Auteur</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRapports.map((rapport) => {
                    const tc = typeColors[rapport.type];
                    return (
                      <tr key={rapport.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', tc.bg)}>
                              <FileText size={16} className={tc.text} />
                            </div>
                            <span className="font-medium text-gray-900">{rapport.nom}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={cn('text-xs font-semibold px-2 py-1 rounded-full', tc.bg, tc.text)}>
                            {rapport.type === 'mensuel' ? 'Mensuel' :
                             rapport.type === 'financier' ? 'Financier' :
                             rapport.type === 'avancement' ? 'Avancement' :
                             rapport.type === 'decompte' ? 'Décompte' : 'BPU'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-xs">{formatDate(rapport.date)}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={cn('text-xs font-bold px-2.5 py-1 rounded-full',
                            rapport.format === 'PDF' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                          )}>
                            {rapport.format}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-500">{rapport.taille}</td>
                        <td className="py-3 px-4 text-gray-500 text-xs hidden md:table-cell">{rapport.auteur}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => { setSelectedReport(rapport.id); setActiveView('preview'); }}
                              className="p-1.5 hover:bg-violet-50 rounded-lg transition-colors text-violet-500"
                            >
                              <Eye size={14} />
                            </button>
                            <button 
                              onClick={() => { if(rapport.format === 'Excel') handleExportExcel(); else handlePrint(); }}
                              className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500"
                            >
                              <Download size={14} />
                            </button>
                            <button 
                              onClick={handlePrint}
                              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400"
                            >
                              <Printer size={14} />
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
        </div>
      )}

      {/* ============ APERÇU RAPPORT ============ */}
      {activeView === 'preview' && (
        <div className="space-y-6">
          {/* Report Header */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header Bar */}
            <div className="bg-gradient-to-r from-violet-700 via-purple-600 to-blue-600 px-8 py-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 size={24} />
                    <span className="text-sm font-medium text-white/70">Royaume du Maroc 🇲🇦</span>
                  </div>
                  <h2 className="text-2xl font-bold">{reportTitle}</h2>
                  <p className="text-white/60 text-sm mt-1">{reportDate} — {selectedProject.name}</p>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-xs text-white/60">N° Marché</p>
                  <p className="font-mono font-bold">{selectedProject.numeroMarche}</p>
                  <p className="text-xs text-white/60 mt-1">Date d'édition</p>
                  <p className="font-medium text-sm">{formatDate(new Date().toISOString())}</p>
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="px-8 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Users size={12} /> {selectedProject.maitreOuvrage}</span>
                <span className="flex items-center gap-1"><Briefcase size={12} /> {selectedProject.entreprise}</span>
                <span className="flex items-center gap-1"><Shield size={12} /> {selectedProject.maitreOeuvre}</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1 text-xs text-violet-600 font-medium hover:bg-violet-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Download size={12} /> PDF
                </button>
                <button 
                  onClick={handleExportExcel}
                  className="inline-flex items-center gap-1 text-xs text-green-600 font-medium hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <FileSpreadsheet size={12} /> Excel
                </button>
                <button 
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1 text-xs text-gray-600 font-medium hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Printer size={12} /> Imprimer
                </button>
              </div>
            </div>

            {/* Section 1: Données Projet */}
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center text-xs font-black text-violet-600">1</span>
                Données du Projet
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                {[
                  { label: 'Projet', value: selectedProject.name },
                  { label: 'Maître d\'ouvrage', value: selectedProject.maitreOuvrage },
                  { label: 'Maître d\'œuvre', value: selectedProject.maitreOeuvre },
                  { label: 'Entreprise', value: selectedProject.entreprise },
                  { label: 'Localisation', value: selectedProject.location },
                  { label: 'Région', value: selectedProject.region },
                  { label: 'N° Marché', value: selectedProject.numeroMarche },
                  { label: 'OS Démarrage', value: formatDate(selectedProject.startDate) },
                  { label: 'Date fin contractuelle', value: formatDate(selectedProject.endDate) },
                  { label: 'Délai', value: `${selectedProject.delaiMois} mois` },
                  { label: 'Montant initial HT', value: formatCurrency(selectedProject.montantInitialHT) },
                  { label: 'TVA', value: `${selectedProject.tva}%` },
                ].map((item, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{item.label}</p>
                    <p className="font-medium text-gray-900 mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Situation Financière */}
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center text-xs font-black text-blue-600">2</span>
                Situation Financière
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                {[
                  { label: 'Montant Révisé HT', value: formatCurrency(montantReviseHT), color: 'text-gray-900' },
                  { label: 'Total Facturé HT', value: formatCurrency(totalFactureHT), color: 'text-blue-600' },
                  { label: 'Total Facturé TTC', value: formatCurrency(totalFactureTTC), color: 'text-blue-700' },
                  { label: 'Total Payé', value: formatCurrency(totalPaye), color: 'text-green-600' },
                  { label: 'Retenue Garantie', value: formatCurrency(totalRetenue), color: 'text-amber-600' },
                  { label: 'Pénalités', value: formatCurrency(totalPenalites), color: 'text-red-600' },
                ].map((item, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-xl p-3 text-center">
                    <p className="text-[10px] text-gray-400 font-semibold uppercase">{item.label}</p>
                    <p className={cn('text-sm font-bold mt-1', item.color)}>{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie chart statuts décomptes */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <PieChartIcon size={14} className="text-violet-500" />
                    Répartition par Statut
                  </h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 11 }}
                        formatter={(value: unknown) => [formatNumber(value as number) + ' DH']}
                      />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Bar chart dépenses trimestrielles */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <BarChart3 size={14} className="text-violet-500" />
                    Dépenses Trimestrielles
                  </h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={depensesTrimestrielles}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="trimestre" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickFormatter={(v: number) => `${(v / 1000000).toFixed(0)}M`} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 11 }}
                        formatter={(value: unknown) => [formatNumber(value as number) + ' DH']}
                      />
                      <Bar dataKey="prevu" fill="#c4b5fd" radius={[4, 4, 0, 0]} name="Prévu" />
                      <Bar dataKey="reel" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Réel" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Section 3: Avancement */}
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-green-100 flex items-center justify-center text-xs font-black text-green-600">3</span>
                Avancement Physique
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-violet-50 to-blue-50 rounded-xl p-4 border border-violet-100 text-center">
                  <p className="text-3xl font-black text-violet-700">{tauxAvancement}%</p>
                  <p className="text-xs text-violet-500 font-medium mt-1">Avancement financier</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100 text-center">
                  <p className="text-3xl font-black text-blue-700">{tempsEcoule}%</p>
                  <p className="text-xs text-blue-500 font-medium mt-1">Temps écoulé</p>
                </div>
                <div className={cn('rounded-xl p-4 border text-center',
                  tempsEcoule > tauxAvancement ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                )}>
                  <p className={cn('text-3xl font-black', tempsEcoule > tauxAvancement ? 'text-red-600' : 'text-green-600')}>
                    {tempsEcoule > tauxAvancement ? '-' : '+'}{Math.abs(tempsEcoule - tauxAvancement)}%
                  </p>
                  <p className={cn('text-xs font-medium mt-1', tempsEcoule > tauxAvancement ? 'text-red-500' : 'text-green-500')}>
                    {tempsEcoule > tauxAvancement ? 'Retard' : 'Avance'}
                  </p>
                </div>
              </div>

              {/* Radar Chart */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-xs font-semibold text-gray-700 mb-3">Avancement par Lot</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="lot" tick={{ fontSize: 9, fill: '#64748b' }} />
                    <Radar name="Prévu" dataKey="prevu" stroke="#c4b5fd" fill="#c4b5fd" fillOpacity={0.3} strokeWidth={2} />
                    <Radar name="Réalisé" dataKey="avancement" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} strokeWidth={2} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 11 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Section 4: Décomptes */}
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-amber-100 flex items-center justify-center text-xs font-black text-amber-600">4</span>
                État des Décomptes
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="py-2 px-3 text-left font-semibold text-gray-500">N°</th>
                      <th className="py-2 px-3 text-left font-semibold text-gray-500">Période</th>
                      <th className="py-2 px-3 text-right font-semibold text-gray-500">Montant HT</th>
                      <th className="py-2 px-3 text-right font-semibold text-gray-500">TTC</th>
                      <th className="py-2 px-3 text-right font-semibold text-gray-500">Retenue</th>
                      <th className="py-2 px-3 text-right font-semibold text-gray-500">Net</th>
                      <th className="py-2 px-3 text-center font-semibold text-gray-500">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDecomptes.map(d => {
                      const net = d.montantTTC - d.retenue - d.penalites - d.avance;
                      return (
                        <tr key={d.id} className="border-b border-gray-50">
                          <td className="py-2 px-3 font-semibold">DC-{String(d.numero).padStart(2, '0')}</td>
                          <td className="py-2 px-3 text-gray-600">{d.mois}</td>
                          <td className="py-2 px-3 text-right">{formatNumber(d.montantHT)}</td>
                          <td className="py-2 px-3 text-right font-semibold text-blue-600">{formatNumber(d.montantTTC)}</td>
                          <td className="py-2 px-3 text-right text-amber-600">-{formatNumber(d.retenue)}</td>
                          <td className="py-2 px-3 text-right font-bold text-violet-700">{formatNumber(net)}</td>
                          <td className="py-2 px-3 text-center">
                            <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full',
                              d.status === 'paye' ? 'bg-green-50 text-green-600' :
                              d.status === 'valide' ? 'bg-blue-50 text-blue-600' :
                              'bg-amber-50 text-amber-600'
                            )}>
                              {d.status === 'paye' ? 'Payé' : d.status === 'valide' ? 'Validé' : 'Brouillon'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 5: Risques */}
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-red-100 flex items-center justify-center text-xs font-black text-red-600">5</span>
                Risques & Alertes
              </h3>
              <div className="space-y-3">
                {risques.map(risque => (
                  <div key={risque.id} className={cn(
                    'rounded-xl p-4 border flex items-start gap-3',
                    risque.niveau === 'élevé' ? 'bg-red-50 border-red-200' :
                    risque.niveau === 'moyen' ? 'bg-amber-50 border-amber-200' :
                    'bg-green-50 border-green-200'
                  )}>
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                      risque.niveau === 'élevé' ? 'bg-red-100' :
                      risque.niveau === 'moyen' ? 'bg-amber-100' : 'bg-green-100'
                    )}>
                      <AlertTriangle size={16} className={cn(
                        risque.niveau === 'élevé' ? 'text-red-600' :
                        risque.niveau === 'moyen' ? 'text-amber-600' : 'text-green-600'
                      )} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-gray-900">{risque.libelle}</h4>
                        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full uppercase',
                          risque.niveau === 'élevé' ? 'bg-red-200 text-red-700' :
                          risque.niveau === 'moyen' ? 'bg-amber-200 text-amber-700' :
                          'bg-green-200 text-green-700'
                        )}>
                          {risque.niveau}
                        </span>
                      </div>
                      <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-400 font-medium">Impact: </span>
                          <span className="text-gray-600">{risque.impact}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-medium">Action: </span>
                          <span className="text-gray-600">{risque.action}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 6: Données clés */}
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-xs font-black text-indigo-600">6</span>
                Données Clés du Mois
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Articles BPU', value: bpuItems.length, icon: <Table size={14} /> },
                  { label: 'Pages Métré', value: metrePages.length, icon: <FileSpreadsheet size={14} /> },
                  { label: 'Décomptes', value: decomptes.length, icon: <Receipt size={14} /> },
                  { label: 'Avenants', value: avenants.length, icon: <TrendingUp size={14} /> },
                  { label: 'Ordres Service', value: ordresService.length, icon: <ClipboardList size={14} /> },
                  { label: 'Zones suivies', value: etatsLieux.length, icon: <Building2 size={14} /> },
                ].map((item, idx) => (
                  <div key={idx} className="bg-violet-50 rounded-xl p-3 text-center border border-violet-100">
                    <div className="flex justify-center mb-1 text-violet-500">{item.icon}</div>
                    <p className="text-2xl font-black text-violet-700">{item.value}</p>
                    <p className="text-[10px] text-violet-500 font-medium">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-4 bg-gray-50 text-center">
              <p className="text-[10px] text-gray-400">
                Rapport généré automatiquement par Métré & Suivi BTP — Application de Gestion des Marchés Publics 🇲🇦
              </p>
              <p className="text-[10px] text-gray-300 mt-0.5">
                Conforme à la réglementation marocaine des marchés publics — {currentProject.maitreOuvrage}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
