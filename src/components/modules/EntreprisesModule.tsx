import React, { useMemo, useState } from 'react';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Phone,
  Mail,
  Star,
  Award,
  Wallet,
  BadgeCheck,
  X,
  AlertTriangle,
  Users,
  ClipboardList
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatCurrency, formatNumber } from '../../utils/format';
import { bpuItems } from '../../data/mockData';

interface SubcontractWorkItem {
  articleCode: string;
  designation: string;
  unite: string;
  quantiteInitiale: number;
  quantiteRealisee: number;
  prixUnitaire: number;
  montantPaye: number;
  modePaiement?: 'unitaire' | 'forfait';
  montantForfait?: number;
}

interface Subcontractor {
  id: string;
  raisonSociale: string;
  formeJuridique: string;
  ice: string;
  rc: string;
  ville: string;
  adresse: string;
  telephone: string;
  email: string;
  corpsEtat: string[];
  lots: string[];
  classement: string;
  qualification: string;
  capital: number;
  note: number; // 1-5
  effectif: number;
  capaciteMensuelle: number; // DH
  assuranceRC: string;
  cnss: string;
  rib: string;
  delaiPaiement: string;
  statut: 'agrée' | 'en_attente' | 'suspendu' | 'blacklist';
  documentsComplets: boolean;
  travaux: SubcontractWorkItem[];
}

const SUBCONTRACTORS: Subcontractor[] = [
  {
    id: 'ST-001',
    raisonSociale: 'TRAVAUX MAROC SUD',
    formeJuridique: 'SARL',
    ice: '001528893000054',
    rc: '12544',
    ville: 'Agadir',
    adresse: 'Zone Industrielle Tassila, Lot 45',
    telephone: '0528223344',
    email: 'contact@tms-btp.ma',
    corpsEtat: ['Gros œuvre', 'Terrassement'],
    lots: ['Fondations', 'Structure', 'VRD'],
    classement: 'Classe 1',
    qualification: 'B1, B2',
    capital: 5000000,
    note: 4.5,
    effectif: 85,
    capaciteMensuelle: 2800000,
    assuranceRC: 'AXA RC Pro',
    cnss: 'CNSS-112233',
    rib: 'RIB 007 125 0000001234567890 45',
    delaiPaiement: '45 jours fin de mois',
    statut: 'agrée',
    documentsComplets: true,
    travaux: [
      {
        articleCode: '03.01',
        designation: 'Poteaux BA B25',
        unite: 'm³',
        quantiteInitiale: 120,
        quantiteRealisee: 65,
        prixUnitaire: 950,
        montantPaye: 52000,
        modePaiement: 'unitaire'
      },
      {
        articleCode: '04.01',
        designation: 'Maçonnerie 15cm',
        unite: 'm²',
        quantiteInitiale: 1800,
        quantiteRealisee: 820,
        prixUnitaire: 145,
        montantPaye: 98000,
        modePaiement: 'unitaire'
      }
    ]
  },
  {
    id: 'ST-002',
    raisonSociale: 'BUILDING CORP',
    formeJuridique: 'SA',
    ice: '002889114000022',
    rc: '55882',
    ville: 'Casablanca',
    adresse: 'Bd Anfa, Résidence Les Fleurs',
    telephone: '0522998877',
    email: 'info@building-corp.ma',
    corpsEtat: ['Second œuvre', 'Revêtements'],
    lots: ['Carrelage', 'Peinture', 'Menuiserie'],
    classement: 'Classe S',
    qualification: 'Toutes',
    capital: 20000000,
    note: 5,
    effectif: 220,
    capaciteMensuelle: 7200000,
    assuranceRC: 'Wafa Assurance',
    cnss: 'CNSS-445566',
    rib: 'RIB 007 220 0000009876543210 12',
    delaiPaiement: '30 jours',
    statut: 'agrée',
    documentsComplets: true,
    travaux: [
      {
        articleCode: '07.01',
        designation: 'Carrelage grès cérame',
        unite: 'm²',
        quantiteInitiale: 2200,
        quantiteRealisee: 1240,
        prixUnitaire: 180,
        montantPaye: 185000,
        modePaiement: 'unitaire'
      },
      {
        articleCode: '09.01',
        designation: 'Peinture intérieure',
        unite: 'm²',
        quantiteInitiale: 6400,
        quantiteRealisee: 2100,
        prixUnitaire: 55,
        montantPaye: 88000,
        modePaiement: 'unitaire'
      }
    ]
  },
  {
    id: 'ST-003',
    raisonSociale: 'ÉLECTRO PROJET',
    formeJuridique: 'SARL AU',
    ice: '003778890001111',
    rc: '77890',
    ville: 'Rabat',
    adresse: 'Avenue Mohamed V, Rabat',
    telephone: '0537889900',
    email: 'contact@electropro.ma',
    corpsEtat: ['Électricité'],
    lots: ['CFO/CFA', 'Tableaux', 'Câblage'],
    classement: 'Classe 2',
    qualification: 'C1, C2',
    capital: 1500000,
    note: 3.8,
    effectif: 45,
    capaciteMensuelle: 1400000,
    assuranceRC: 'RMA',
    cnss: 'CNSS-778899',
    rib: 'RIB 007 330 0000001112223334 99',
    delaiPaiement: '60 jours fin de mois',
    statut: 'en_attente',
    documentsComplets: false,
    travaux: [
      {
        articleCode: '11.01',
        designation: 'Câblage CFO',
        unite: 'Fft',
        quantiteInitiale: 1,
        quantiteRealisee: 0.35,
        prixUnitaire: 210000,
        montantPaye: 55000,
        modePaiement: 'unitaire'
      }
    ]
  }
];

const statusConfig: Record<Subcontractor['statut'], { label: string; color: string; bg: string }> = {
  agrée: { label: 'Agréé', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  en_attente: { label: 'En attente', color: 'text-amber-700', bg: 'bg-amber-100' },
  suspendu: { label: 'Suspendu', color: 'text-red-700', bg: 'bg-red-100' },
  blacklist: { label: 'Blacklist', color: 'text-slate-700', bg: 'bg-slate-200' }
};

const EntreprisesModule: React.FC = () => {
  const [subcontractors, setSubcontractors] = useState<Subcontractor[]>(SUBCONTRACTORS);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState<Subcontractor['statut'] | 'all'>('all');
  const [filterCorps, setFilterCorps] = useState<string>('all');
  const [selectedSubcontractorId, setSelectedSubcontractorId] = useState<string | null>(SUBCONTRACTORS[0]?.id || null);
  const [showWorkModal, setShowWorkModal] = useState(false);
  const [workModalMode, setWorkModalMode] = useState<'add' | 'edit'>('add');
  const [editingWorkIndex, setEditingWorkIndex] = useState<number | null>(null);
  const [articleMode, setArticleMode] = useState<'bpu' | 'other'>('bpu');
  const [selectedBpuCode, setSelectedBpuCode] = useState('');
  const [paymentMode, setPaymentMode] = useState<'unitaire' | 'forfait'>('unitaire');
  const [workForm, setWorkForm] = useState({
    articleCode: '',
    designation: '',
    unite: 'm²',
    quantiteInitiale: 0,
    quantiteRealisee: 0,
    prixUnitaire: 0,
    montantPaye: 0,
    montantForfait: 0
  });

  const corpsEtatList = useMemo(() => {
    const set = new Set<string>();
    subcontractors.forEach((s) => s.corpsEtat.forEach((c) => set.add(c)));
    return Array.from(set);
  }, [subcontractors]);

  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [newSub, setNewSub] = useState<Partial<Subcontractor>>({
    formeJuridique: 'SARL',
    statut: 'en_attente',
    note: 3,
    corpsEtat: [],
    lots: [],
    classement: 'Classe 3',
    qualification: ''
  });

  const selectedSubcontractor = subcontractors.find((s) => s.id === selectedSubcontractorId) || null;

  const handleAdd = () => {
    if (!newSub.raisonSociale || !newSub.ice) return;

    if (editingSubId) {
      setSubcontractors((prev) => prev.map(s => s.id === editingSubId ? {
        ...s,
        ...newSub,
        capital: Number(newSub.capital) || 0,
        note: Number(newSub.note) || 3,
        effectif: Number(newSub.effectif) || 0,
        capaciteMensuelle: Number(newSub.capaciteMensuelle) || 0,
      } as Subcontractor : s));
    } else {
      const created: Subcontractor = {
        id: `ST-${Date.now()}`,
        raisonSociale: newSub.raisonSociale || '',
        formeJuridique: newSub.formeJuridique || 'SARL',
        ice: newSub.ice || '',
        rc: newSub.rc || '',
        ville: newSub.ville || '',
        adresse: newSub.adresse || '',
        telephone: newSub.telephone || '',
        email: newSub.email || '',
        corpsEtat: newSub.corpsEtat || [],
        lots: newSub.lots || [],
        classement: newSub.classement || 'Classe 3',
        qualification: newSub.qualification || '',
        capital: Number(newSub.capital) || 0,
        note: Number(newSub.note) || 3,
        effectif: Number(newSub.effectif) || 0,
        capaciteMensuelle: Number(newSub.capaciteMensuelle) || 0,
        assuranceRC: newSub.assuranceRC || '',
        cnss: newSub.cnss || '',
        rib: newSub.rib || '',
        delaiPaiement: newSub.delaiPaiement || '45 jours fin de mois',
        statut: newSub.statut || 'en_attente',
        documentsComplets: Boolean(newSub.documentsComplets),
        travaux: []
      };
      setSubcontractors((prev) => [created, ...prev]);
    }

    setShowForm(false);
    setEditingSubId(null);
    setNewSub({ formeJuridique: 'SARL', statut: 'en_attente', note: 3, corpsEtat: [], lots: [], classement: 'Classe 3', qualification: '' });
  };

  const handleAddWorkItem = () => {
    if (!selectedSubcontractorId || !workForm.articleCode || !workForm.designation) return;
    setSubcontractors((prev) =>
      prev.map((sub) =>
        sub.id === selectedSubcontractorId
          ? {
              ...sub,
              travaux: [
                ...sub.travaux,
                {
                  articleCode: workForm.articleCode,
                  designation: workForm.designation,
                  unite: workForm.unite,
                  quantiteInitiale: Number(workForm.quantiteInitiale) || 0,
                  quantiteRealisee: Number(workForm.quantiteRealisee) || 0,
                  prixUnitaire: Number(workForm.prixUnitaire) || 0,
                  montantPaye: Number(workForm.montantPaye) || 0,
                  modePaiement: paymentMode,
                  montantForfait: Number(workForm.montantForfait) || 0
                }
              ]
            }
          : sub
      )
    );
    setShowWorkModal(false);
    setArticleMode('bpu');
    setSelectedBpuCode('');
    setPaymentMode('unitaire');
    setWorkForm({
      articleCode: '',
      designation: '',
      unite: 'm²',
      quantiteInitiale: 0,
      quantiteRealisee: 0,
      prixUnitaire: 0,
      montantPaye: 0,
      montantForfait: 0
    });
  };

  const handleEditWorkItem = () => {
    if (editingWorkIndex === null || !selectedSubcontractorId) return;
    setSubcontractors((prev) =>
      prev.map((sub) => {
        if (sub.id !== selectedSubcontractorId) return sub;
        const updated = [...sub.travaux];
        updated[editingWorkIndex] = {
          ...updated[editingWorkIndex],
          articleCode: workForm.articleCode,
          designation: workForm.designation,
          unite: workForm.unite,
          quantiteInitiale: Number(workForm.quantiteInitiale) || 0,
          quantiteRealisee: Number(workForm.quantiteRealisee) || 0,
          prixUnitaire: Number(workForm.prixUnitaire) || 0,
          montantPaye: Number(workForm.montantPaye) || 0,
          modePaiement: paymentMode,
          montantForfait: Number(workForm.montantForfait) || 0
        };
        return { ...sub, travaux: updated };
      })
    );
    setShowWorkModal(false);
    setEditingWorkIndex(null);
    setWorkModalMode('add');
    setArticleMode('bpu');
    setSelectedBpuCode('');
    setPaymentMode('unitaire');
    setWorkForm({
      articleCode: '',
      designation: '',
      unite: 'm²',
      quantiteInitiale: 0,
      quantiteRealisee: 0,
      prixUnitaire: 0,
      montantPaye: 0,
      montantForfait: 0
    });
  };

  const filteredList = subcontractors.filter((s) => {
    const matchSearch =
      s.raisonSociale.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.ice.includes(searchTerm) ||
      s.ville.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'all' || s.statut === filterStatus;
    const matchCorps = filterCorps === 'all' || s.corpsEtat.includes(filterCorps);
    return matchSearch && matchStatus && matchCorps;
  });

  const workSummary = useMemo(() => {
    if (!selectedSubcontractor) return null;
    const totalInitial = selectedSubcontractor.travaux.reduce((s, t) => s + t.quantiteInitiale * t.prixUnitaire, 0);
    const totalRealise = selectedSubcontractor.travaux.reduce((s, t) => {
      const isForfait = t.modePaiement === 'forfait';
      return s + (isForfait ? (t.montantForfait || 0) : t.quantiteRealisee * t.prixUnitaire);
    }, 0);
    const totalPaye = selectedSubcontractor.travaux.reduce((s, t) => s + t.montantPaye, 0);
    const reste = totalRealise - totalPaye;
    return { totalInitial, totalRealise, totalPaye, reste };
  }, [selectedSubcontractor]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-600" />
            Sous-traitants BTP
          </h2>
          <p className="text-slate-500 mt-1">Gestion des partenaires, agréments, RC Pro et capacités</p>
        </div>
        <button
          onClick={() => {
            setEditingSubId(null);
            setNewSub({
              formeJuridique: 'SARL',
              statut: 'en_attente',
              note: 3,
              corpsEtat: [],
              lots: [],
              classement: 'Classe 3',
              qualification: ''
            });
            setShowForm(true);
          }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Ajouter Sous-traitant
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Rechercher par raison sociale, ICE, ville..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-3 py-2 border border-slate-200 rounded-lg"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
        >
          <option value="all">Tous statuts</option>
          <option value="agrée">Agréés</option>
          <option value="en_attente">En attente</option>
          <option value="suspendu">Suspendus</option>
          <option value="blacklist">Blacklist</option>
        </select>
        <select
          className="px-3 py-2 border border-slate-200 rounded-lg"
          value={filterCorps}
          onChange={(e) => setFilterCorps(e.target.value)}
        >
          <option value="all">Tous corps d’état</option>
          {corpsEtatList.map((corps) => (
            <option key={corps} value={corps}>{corps}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredList.map((ent) => {
          const status = statusConfig[ent.statut];
          return (
            <div key={ent.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-700 font-bold text-lg">
                      {ent.raisonSociale.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 leading-tight">{ent.raisonSociale}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {ent.formeJuridique} • Capital: {formatCurrency(ent.capital)}
                      </p>
                      <div className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold mt-2', status.bg, status.color)}>
                        <BadgeCheck className="w-3 h-3 mr-1" /> {status.label}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-orange-500" />
                    <span className="font-medium">{ent.classement}</span>
                    <span className="text-slate-300">|</span>
                    <span>Qualif: {ent.qualification || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{ent.adresse}, {ent.ville}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{ent.telephone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{ent.email}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white rounded-lg border border-slate-100 p-2">
                    <p className="text-slate-400">Effectif</p>
                    <p className="text-sm font-semibold text-slate-800 flex items-center gap-1">
                      <Users className="w-3 h-3" /> {ent.effectif}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg border border-slate-100 p-2">
                    <p className="text-slate-400">Capacité mensuelle</p>
                    <p className="text-sm font-semibold text-slate-800 flex items-center gap-1">
                      <Wallet className="w-3 h-3" /> {formatCurrency(ent.capaciteMensuelle)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ent.corpsEtat.map((c) => (
                    <span key={c} className="text-[10px] font-semibold px-2 py-1 rounded-full bg-indigo-50 text-indigo-600">
                      {c}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {ent.lots.map((lot) => (
                    <span key={lot} className="text-[10px] font-semibold px-2 py-1 rounded-full bg-amber-50 text-amber-600">
                      {lot}
                    </span>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn('w-4 h-4', star <= ent.note ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200')}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingSubId(ent.id);
                        setNewSub({
                          raisonSociale: ent.raisonSociale,
                          formeJuridique: ent.formeJuridique,
                          ice: ent.ice,
                          rc: ent.rc,
                          ville: ent.ville,
                          adresse: ent.adresse,
                          telephone: ent.telephone,
                          email: ent.email,
                          corpsEtat: ent.corpsEtat,
                          lots: ent.lots,
                          classement: ent.classement,
                          qualification: ent.qualification,
                          capital: ent.capital,
                          note: ent.note,
                          effectif: ent.effectif,
                          capaciteMensuelle: ent.capaciteMensuelle,
                          assuranceRC: ent.assuranceRC,
                          cnss: ent.cnss,
                          rib: ent.rib,
                          delaiPaiement: ent.delaiPaiement,
                          statut: ent.statut,
                          documentsComplets: ent.documentsComplets
                        });
                        setShowForm(true);
                      }}
                      className="text-[10px] px-2 py-1 rounded font-semibold transition-colors bg-blue-50 text-blue-600 hover:bg-blue-100"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => setSubcontractors(prev => prev.filter(s => s.id !== ent.id))}
                      className="text-[10px] px-2 py-1 rounded font-semibold transition-colors bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      Supprimer
                    </button>
                    <button
                      onClick={() => setSelectedSubcontractorId(ent.id)}
                      className={cn(
                        'text-[10px] px-2 py-1 rounded font-semibold transition-colors',
                        selectedSubcontractorId === ent.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      )}
                    >
                      Travaux
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ClipboardList size={18} className="text-indigo-600" />
              Suivi des Travaux Sous-traités
            </h3>
            <p className="text-xs text-gray-500 mt-1">Quantités exécutées, prix unitaires, paiements et reste à payer</p>
          </div>
          <button
            onClick={() => {
              setWorkModalMode('add');
              setEditingWorkIndex(null);
              setArticleMode('bpu');
              setSelectedBpuCode('');
              setPaymentMode('unitaire');
              setWorkForm({
                articleCode: '',
                designation: '',
                unite: 'm²',
                quantiteInitiale: 0,
                quantiteRealisee: 0,
                prixUnitaire: 0,
                montantPaye: 0,
                montantForfait: 0
              });
              setShowWorkModal(true);
            }}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm font-semibold"
            disabled={!selectedSubcontractor}
          >
            <Plus size={14} /> Ajouter un article
          </button>
        </div>

        {selectedSubcontractor ? (
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">Sous-traitant sélectionné</p>
                <h4 className="text-lg font-bold text-gray-900">{selectedSubcontractor.raisonSociale}</h4>
              </div>
              {workSummary && (
                <div className="flex flex-wrap gap-3">
                  <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2">
                    <p className="text-[10px] text-gray-500 uppercase font-semibold">Montant initial</p>
                    <p className="text-sm font-bold text-gray-900">{formatCurrency(workSummary.totalInitial)}</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2">
                    <p className="text-[10px] text-blue-500 uppercase font-semibold">Montant réalisé</p>
                    <p className="text-sm font-bold text-blue-700">{formatCurrency(workSummary.totalRealise)}</p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2">
                    <p className="text-[10px] text-emerald-500 uppercase font-semibold">Montant payé</p>
                    <p className="text-sm font-bold text-emerald-700">{formatCurrency(workSummary.totalPaye)}</p>
                  </div>
                  <div className={cn('border rounded-xl px-4 py-2', workSummary.reste > 0 ? 'bg-amber-50 border-amber-100' : 'bg-green-50 border-green-100')}>
                    <p className="text-[10px] uppercase font-semibold text-amber-600">Reste à payer</p>
                    <p className="text-sm font-bold text-amber-700">{formatCurrency(Math.max(0, workSummary.reste))}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/60 border-b border-gray-100">
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Article</th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Unité</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté initiale</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté réalisée</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Taux</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Mode</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">P.U.</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant réalisé</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Payé</th>
                    <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Reste</th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSubcontractor.travaux.map((item, idx) => {
                    const isForfait = item.modePaiement === 'forfait';
                    const montantRealise = isForfait ? (item.montantForfait || 0) : item.quantiteRealisee * item.prixUnitaire;
                    const taux = item.quantiteInitiale > 0 ? (item.quantiteRealisee / item.quantiteInitiale) * 100 : 0;
                    const reste = montantRealise - item.montantPaye;
                    return (
                      <tr key={`${item.articleCode}-${item.designation}`} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                            {item.articleCode}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-800 font-medium">{item.designation}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{item.unite}</span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-600">{formatNumber(item.quantiteInitiale)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(item.quantiteRealisee)}</td>
                        <td className="py-3 px-4 text-right font-bold text-indigo-700">{taux.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-right">
                          <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full',
                            isForfait ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                          )}>
                            {isForfait ? 'Forfait' : 'Unitaire'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-700">{formatNumber(item.prixUnitaire)}</td>
                        <td className="py-3 px-4 text-right font-bold text-blue-600">{formatCurrency(montantRealise)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-emerald-600">{formatCurrency(item.montantPaye)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-amber-600">{formatCurrency(Math.max(0, reste))}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => {
                              const matchedBpu = bpuItems.find((b) => b.code === item.articleCode);
                              setWorkModalMode('edit');
                              setEditingWorkIndex(idx);
                              setShowWorkModal(true);
                              setPaymentMode(item.modePaiement || 'unitaire');
                              setArticleMode(matchedBpu ? 'bpu' : 'other');
                              setSelectedBpuCode(matchedBpu ? matchedBpu.code : '');
                              setWorkForm({
                                articleCode: item.articleCode,
                                designation: item.designation,
                                unite: item.unite,
                                quantiteInitiale: item.quantiteInitiale,
                                quantiteRealisee: item.quantiteRealisee,
                                prixUnitaire: item.prixUnitaire,
                                montantPaye: item.montantPaye,
                                montantForfait: item.montantForfait || 0
                              });
                            }}
                            className="text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            Modifier
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-10 text-center text-gray-500">
            Sélectionnez un sous-traitant pour afficher les quantités et paiements.
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full overflow-hidden animate-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800">Nouveau Sous-traitant</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Raison Sociale</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.raisonSociale || ''}
                  onChange={(e) => setNewSub({ ...newSub, raisonSociale: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Forme Juridique</label>
                <select
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.formeJuridique}
                  onChange={(e) => setNewSub({ ...newSub, formeJuridique: e.target.value })}
                >
                  <option>SARL</option>
                  <option>SARL AU</option>
                  <option>SA</option>
                  <option>SNC</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ICE</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.ice || ''}
                  onChange={(e) => setNewSub({ ...newSub, ice: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">RC</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.rc || ''}
                  onChange={(e) => setNewSub({ ...newSub, rc: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ville</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.ville || ''}
                  onChange={(e) => setNewSub({ ...newSub, ville: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Adresse</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.adresse || ''}
                  onChange={(e) => setNewSub({ ...newSub, adresse: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.telephone || ''}
                  onChange={(e) => setNewSub({ ...newSub, telephone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.email || ''}
                  onChange={(e) => setNewSub({ ...newSub, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Corps d’état (séparés par virgule)</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={(newSub.corpsEtat || []).join(', ')}
                  onChange={(e) => setNewSub({ ...newSub, corpsEtat: e.target.value.split(',').map((v) => v.trim()).filter(Boolean) })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lots (séparés par virgule)</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={(newSub.lots || []).join(', ')}
                  onChange={(e) => setNewSub({ ...newSub, lots: e.target.value.split(',').map((v) => v.trim()).filter(Boolean) })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Classement</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.classement || ''}
                  onChange={(e) => setNewSub({ ...newSub, classement: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Qualification</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  value={newSub.qualification || ''}
                  onChange={(e) => setNewSub({ ...newSub, qualification: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={Boolean(newSub.documentsComplets)}
                  onChange={(e) => setNewSub({ ...newSub, documentsComplets: e.target.checked })}
                />
                <span className="text-sm text-slate-600 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Dossier complet (RC, CNSS, RC Pro)
                </span>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                onClick={handleAdd}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showWorkModal && selectedSubcontractor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">
                {workModalMode === 'edit' ? 'Modifier un article sous-traité' : 'Ajouter un article sous-traité'}
              </h3>
              <button onClick={() => setShowWorkModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
                Sélectionnez un article depuis le BPU, ou choisissez "Autre" pour un travail non prévu au BPU.
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Source Article</label>
                <div className="flex items-center gap-3 mt-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="articleMode"
                      checked={articleMode === 'bpu'}
                      onChange={() => setArticleMode('bpu')}
                      disabled={workModalMode === 'edit'}
                    />
                    <span>Depuis BPU</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="articleMode"
                      checked={articleMode === 'other'}
                      onChange={() => setArticleMode('other')}
                    />
                    <span>Autre</span>
                  </label>
                </div>
              </div>

              {articleMode === 'bpu' ? (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Sélection BPU</label>
                  <select
                    value={selectedBpuCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      const item = bpuItems.find((b) => b.code === code);
                      setSelectedBpuCode(code);
                      if (item) {
                        setWorkForm((prev) => ({
                          ...prev,
                          articleCode: item.code,
                          designation: item.designation,
                          unite: item.unite,
                          prixUnitaire: item.prixUnitaire
                        }));
                      }
                    }}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="">Choisir un article BPU</option>
                    {bpuItems.map((item) => (
                      <option key={item.id} value={item.code}>
                        {item.code} — {item.designation}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">Les unités et prix sont repris automatiquement.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase">Code Article</label>
                    <input
                      type="text"
                      value={workForm.articleCode}
                      onChange={(e) => setWorkForm({ ...workForm, articleCode: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                      placeholder="Ex: ST-001"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase">Désignation</label>
                    <input
                      type="text"
                      value={workForm.designation}
                      onChange={(e) => setWorkForm({ ...workForm, designation: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                      placeholder="Travaux hors BPU"
                    />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Unité</label>
                  <input
                    type="text"
                    value={workForm.unite}
                    onChange={(e) => setWorkForm({ ...workForm, unite: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                    disabled={articleMode === 'bpu' && workModalMode !== 'edit'}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Prix unitaire (DH)</label>
                  <input
                    type="number"
                    value={workForm.prixUnitaire}
                    onChange={(e) => setWorkForm({ ...workForm, prixUnitaire: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                  {articleMode === 'bpu' && (
                    <p className="text-[10px] text-gray-400 mt-1">Prix BPU modifiable pour la sous-traitance.</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Mode de paiement</label>
                <div className="flex items-center gap-3 mt-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === 'unitaire'}
                      onChange={() => setPaymentMode('unitaire')}
                    />
                    <span>Unitaire</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === 'forfait'}
                      onChange={() => setPaymentMode('forfait')}
                    />
                    <span>Forfait</span>
                  </label>
                </div>
              </div>

              {paymentMode === 'forfait' && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Montant forfaitaire (DH)</label>
                  <input
                    type="number"
                    value={workForm.montantForfait}
                    onChange={(e) => setWorkForm({ ...workForm, montantForfait: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              )}
                              <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase">Qté initiale</label>
                    <input
                      type="number"
                      value={workForm.quantiteInitiale}
                      onChange={(e) => setWorkForm({ ...workForm, quantiteInitiale: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase">Qté réalisée</label>
                    <input
                      type="number"
                      value={workForm.quantiteRealisee}
                      onChange={(e) => setWorkForm({ ...workForm, quantiteRealisee: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                      disabled={paymentMode === 'forfait'}
                    />
                  </div>
                </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Montant payé (DH)</label>
                <input
                  type="number"
                  value={workForm.montantPaye}
                  onChange={(e) => setWorkForm({ ...workForm, montantPaye: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Montant réalisé</span>
                <span className="text-sm font-bold text-indigo-700">
                  {formatCurrency(
                    paymentMode === 'forfait'
                      ? (workForm.montantForfait || 0)
                      : (workForm.quantiteRealisee || 0) * (workForm.prixUnitaire || 0)
                  )}
                </span>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowWorkModal(false)} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">
                  Annuler
                </button>
                <button
                  onClick={workModalMode === 'edit' ? handleEditWorkItem : handleAddWorkItem}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
                >
                  {workModalMode === 'edit' ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EntreprisesModule;
