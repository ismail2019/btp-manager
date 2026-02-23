import { useState } from 'react';
import {
  Settings, Building2, Users, Shield, Globe, Palette, Bell, Database,
  ChevronRight, Save, Plus, Trash2, Edit3, CheckCircle2, Lock,
  Mail, Phone, MapPin, Briefcase, FileText, Calculator, Percent,
  Calendar, Clock, HardDrive, Download, Upload, Eye, EyeOff, X,
  AlertTriangle
} from 'lucide-react';
import { cn } from '../utils/cn';
import { formatCurrency, formatDate } from '../utils/format';

type SettingsTab = 'general' | 'projets' | 'utilisateurs' | 'notifications' | 'securite' | 'apparence' | 'donnees';

interface UserAccount {
  id: string;
  nom: string;
  email: string;
  role: 'admin' | 'ingenieur' | 'metreur' | 'chef_chantier' | 'comptable' | 'consultant';
  telephone: string;
  status: 'actif' | 'inactif';
  derniereConnexion: string;
  photo?: string;
}

interface ProjectConfig {
  id: string;
  nom: string;
  statut: 'en_cours' | 'termine' | 'suspendu' | 'arrete';
  montantHT: number;
  dateDebut: string;
  dateFin: string;
  ville: string;
}

const users: UserAccount[] = [
  { id: 'U001', nom: 'Ing. Youssef El Amrani', email: 'y.elamrani@sogea.ma', role: 'admin', telephone: '+212 6 61 23 45 67', status: 'actif', derniereConnexion: '2024-12-31' },
  { id: 'U002', nom: 'Karim Benali', email: 'k.benali@sogea.ma', role: 'ingenieur', telephone: '+212 6 62 34 56 78', status: 'actif', derniereConnexion: '2024-12-30' },
  { id: 'U003', nom: 'Fatima Zahra Idrissi', email: 'f.idrissi@sogea.ma', role: 'metreur', telephone: '+212 6 63 45 67 89', status: 'actif', derniereConnexion: '2024-12-29' },
  { id: 'U004', nom: 'Hassan Tazi', email: 'h.tazi@sogea.ma', role: 'chef_chantier', telephone: '+212 6 64 56 78 90', status: 'actif', derniereConnexion: '2024-12-31' },
  { id: 'U005', nom: 'Amina Berrada', email: 'a.berrada@sogea.ma', role: 'comptable', telephone: '+212 6 65 67 89 01', status: 'actif', derniereConnexion: '2024-12-28' },
  { id: 'U006', nom: 'Mohammed Senhaji', email: 'm.senhaji@atlas.ma', role: 'consultant', telephone: '+212 6 66 78 90 12', status: 'inactif', derniereConnexion: '2024-11-15' },
];

const projects: ProjectConfig[] = [
  { id: 'P001', nom: 'Résidence Al Andalous — Casablanca', statut: 'en_cours', montantHT: 45000000, dateDebut: '2024-01-15', dateFin: '2025-12-31', ville: 'Casablanca' },
  { id: 'P002', nom: 'Complexe Sportif Tanger Med', statut: 'en_cours', montantHT: 28000000, dateDebut: '2024-03-01', dateFin: '2025-09-30', ville: 'Tanger' },
  { id: 'P003', nom: 'Lycée Hassan II — Marrakech', statut: 'suspendu', montantHT: 18500000, dateDebut: '2023-06-01', dateFin: '2025-06-30', ville: 'Marrakech' },
  { id: 'P004', nom: 'Centre Hospitalier Rabat', statut: 'termine', montantHT: 62000000, dateDebut: '2022-01-15', dateFin: '2024-06-30', ville: 'Rabat' },
];

const roleLabels: Record<string, string> = {
  admin: 'Administrateur',
  ingenieur: 'Ingénieur',
  metreur: 'Métreur',
  chef_chantier: 'Chef de Chantier',
  comptable: 'Comptable',
  consultant: 'Consultant',
};

const roleColors: Record<string, string> = {
  admin: 'bg-violet-100 text-violet-700',
  ingenieur: 'bg-blue-100 text-blue-700',
  metreur: 'bg-green-100 text-green-700',
  chef_chantier: 'bg-amber-100 text-amber-700',
  comptable: 'bg-rose-100 text-rose-700',
  consultant: 'bg-gray-100 text-gray-700',
};

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  en_cours: { bg: 'bg-green-50', text: 'text-green-600', label: 'En cours' },
  termine: { bg: 'bg-blue-50', text: 'text-blue-600', label: 'Terminé' },
  suspendu: { bg: 'bg-amber-50', text: 'text-amber-600', label: 'Suspendu' },
  arrete: { bg: 'bg-red-50', text: 'text-red-600', label: 'Arrêté' },
};

export function ParametresModule() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showPasswordField, setShowPasswordField] = useState(false);
  const [saved, setSaved] = useState(false);

  // General settings state with localStorage persistence
  const [generalSettings, setGeneralSettings] = useState(() => {
    const saved = localStorage.getItem('app_general_settings');
    return saved ? JSON.parse(saved) : {
      entreprise: 'SOGEA Maroc SARL',
      rc: 'RC 123456 - Casablanca',
      ice: '001234567000089',
      cnss: '1234567',
      patente: '12345678',
      adresse: '123, Bd Zerktouni, Casablanca 20000',
      telephone: '+212 5 22 34 56 78',
      email: 'contact@sogea.ma',
      website: 'www.sogea.ma',
      tvaDefaut: 20,
      retenueGarantie: 10,
      penaliteJour: 0.001,
      devise: 'DH',
      langue: 'fr',
    };
  });

  const [notifSettings, setNotifSettings] = useState(() => {
    const saved = localStorage.getItem('app_notif_settings');
    return saved ? JSON.parse(saved) : {
      emailDecompte: true,
      emailOS: true,
      emailAvenant: true,
      emailRapport: false,
      emailAgenda: true,
      emailNotes: false,
      pushRetard: true,
      pushPaiement: true,
      pushDocument: false,
      pushAgenda: true,
      pushNotes: true,
      rappelHebdo: true,
      rappelMensuel: true,
    };
  });

  const handleSave = () => {
    localStorage.setItem('app_general_settings', JSON.stringify(generalSettings));
    localStorage.setItem('app_notif_settings', JSON.stringify(notifSettings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'general', label: 'Général', icon: <Settings size={18} />, desc: 'Paramètres entreprise & marché' },
    { id: 'projets', label: 'Projets', icon: <Building2 size={18} />, desc: 'Gestion multi-projets' },
    { id: 'utilisateurs', label: 'Utilisateurs', icon: <Users size={18} />, desc: 'Comptes & rôles' },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} />, desc: 'Alertes & rappels' },
    { id: 'securite', label: 'Sécurité', icon: <Shield size={18} />, desc: 'Accès & mots de passe' },
    { id: 'apparence', label: 'Apparence', icon: <Palette size={18} />, desc: 'Thème & personnalisation' },
    { id: 'donnees', label: 'Données', icon: <Database size={18} />, desc: 'Sauvegarde & export' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Paramètres</h2>
          <p className="text-sm text-gray-500 mt-1">Configuration de l'application et gestion des accès</p>
        </div>
        <button
          onClick={handleSave}
          className={cn(
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md',
            saved
              ? 'bg-green-500 text-white shadow-green-200'
              : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-violet-200 hover:shadow-lg'
          )}
        >
          {saved ? <><CheckCircle2 size={16} /> Enregistré !</> : <><Save size={16} /> Enregistrer</>}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3">
              <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                <Settings size={16} />
                Configuration
              </h3>
            </div>
            <nav className="p-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all mb-1',
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-violet-50 to-blue-50 text-violet-700 font-semibold border border-violet-100'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <span className={cn(activeTab === tab.id ? 'text-violet-500' : 'text-gray-400')}>{tab.icon}</span>
                  <div className="text-left flex-1">
                    <p className="font-medium">{tab.label}</p>
                    <p className="text-[10px] text-gray-400">{tab.desc}</p>
                  </div>
                  <ChevronRight size={14} className={cn(activeTab === tab.id ? 'text-violet-400' : 'text-gray-300')} />
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="xl:col-span-3">
          {/* ======= GENERAL ======= */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Informations entreprise */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Briefcase size={16} className="text-violet-500" />
                  Informations de l'Entreprise
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Raison Sociale', key: 'entreprise', icon: <Building2 size={14} /> },
                    { label: 'Registre de Commerce', key: 'rc', icon: <FileText size={14} /> },
                    { label: 'ICE', key: 'ice', icon: <Shield size={14} /> },
                    { label: 'N° CNSS', key: 'cnss', icon: <Users size={14} /> },
                    { label: 'N° Patente', key: 'patente', icon: <FileText size={14} /> },
                    { label: 'Adresse', key: 'adresse', icon: <MapPin size={14} /> },
                    { label: 'Téléphone', key: 'telephone', icon: <Phone size={14} /> },
                    { label: 'Email', key: 'email', icon: <Mail size={14} /> },
                  ].map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        <span className="text-gray-400">{field.icon}</span>
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={generalSettings[field.key as keyof typeof generalSettings] as string}
                        onChange={(e) => setGeneralSettings({ ...generalSettings, [field.key]: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Paramètres marchés */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Calculator size={16} className="text-blue-500" />
                  Paramètres des Marchés
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <Percent size={14} className="text-gray-400" /> TVA par défaut (%)
                    </label>
                    <input
                      type="number"
                      value={generalSettings.tvaDefaut}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, tvaDefaut: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    />
                    <p className="text-[10px] text-gray-400">TVA standard Maroc: 20%</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <Shield size={14} className="text-gray-400" /> Retenue Garantie (%)
                    </label>
                    <input
                      type="number"
                      value={generalSettings.retenueGarantie}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, retenueGarantie: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    />
                    <p className="text-[10px] text-gray-400">Conforme décret marchés publics</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <AlertTriangle size={14} className="text-gray-400" /> Pénalité / jour
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={generalSettings.penaliteJour}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, penaliteJour: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    />
                    <p className="text-[10px] text-gray-400">1/1000 du montant marché</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <Globe size={14} className="text-gray-400" /> Devise
                    </label>
                    <select
                      value={generalSettings.devise}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, devise: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 bg-white"
                    >
                      <option value="DH">Dirham (DH)</option>
                      <option value="EUR">Euro (€)</option>
                      <option value="USD">Dollar ($)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Réglementation */}
              <div className="bg-gradient-to-br from-violet-50 to-blue-50 rounded-2xl border border-violet-100 p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                  <Shield size={16} className="text-violet-500" />
                  Conformité Réglementaire 🇲🇦
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-white rounded-xl p-4 border border-violet-100">
                    <p className="text-xs font-semibold text-violet-600 mb-1">Décret N° 2-12-349</p>
                    <p className="text-xs text-gray-600">Relatif aux marchés publics — Conditions de passation et exécution</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-violet-100">
                    <p className="text-xs font-semibold text-violet-600 mb-1">Article 52</p>
                    <p className="text-xs text-gray-600">Limitation des avenants à 10% du montant initial du marché</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-violet-100">
                    <p className="text-xs font-semibold text-violet-600 mb-1">Article 65</p>
                    <p className="text-xs text-gray-600">Pénalités de retard: 1/1000 par jour calendaire de retard</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-violet-100">
                    <p className="text-xs font-semibold text-violet-600 mb-1">CCAG-T</p>
                    <p className="text-xs text-gray-600">Cahier des clauses administratives générales applicables aux travaux</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======= PROJETS ======= */}
          {activeTab === 'projets' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Gestion Multi-Projets</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{projects.length} marchés enregistrés</p>
                </div>
                <button
                  onClick={() => setShowAddProjectModal(!showAddProjectModal)}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
                >
                  <Plus size={16} /> Nouveau Projet
                </button>
              </div>

              {showAddProjectModal && (
                <div className="bg-white rounded-2xl border-2 border-violet-200 shadow-lg p-6 animate-fade-in">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                      <Plus size={16} className="text-violet-500" /> Nouveau Projet
                    </h4>
                    <button onClick={() => setShowAddProjectModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                      <X size={16} className="text-gray-400" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Nom du Projet</label>
                      <input type="text" placeholder="Ex: Construction Résidence..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Montant HT (DH)</label>
                      <input type="number" placeholder="45000000" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Ville</label>
                      <select className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 bg-white">
                        <option>Casablanca</option><option>Rabat</option><option>Marrakech</option><option>Tanger</option><option>Fès</option><option>Agadir</option><option>Oujda</option><option>Kenitra</option><option>Meknès</option><option>Tétouan</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Date Début</label>
                      <input type="date" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Date Fin</label>
                      <input type="date" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => { setShowAddProjectModal(false); handleSave(); }} className="bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-violet-200">
                      <span className="flex items-center gap-2"><Save size={14} /> Créer le Projet</span>
                    </button>
                    <button onClick={() => setShowAddProjectModal(false)} className="bg-gray-100 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-200">
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {/* Projects List */}
              <div className="space-y-4">
                {projects.map((project) => {
                  const sc = statusColors[project.statut];
                  const isActive = project.id === 'P001';
                  return (
                    <div key={project.id} className={cn('bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md', isActive ? 'border-violet-200 ring-2 ring-violet-100' : 'border-gray-100')}>
                      <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0', isActive ? 'bg-gradient-to-br from-violet-500 to-blue-500' : 'bg-gray-100')}>
                          <Building2 size={22} className={isActive ? 'text-white' : 'text-gray-400'} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-gray-900 text-sm">{project.nom}</h4>
                            {isActive && <span className="text-[10px] font-bold bg-violet-100 text-violet-600 px-2 py-0.5 rounded-full">ACTIF</span>}
                            <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', sc.bg, sc.text)}>{sc.label}</span>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 flex-wrap">
                            <span className="flex items-center gap-1"><MapPin size={10} /> {project.ville}</span>
                            <span className="flex items-center gap-1"><Calendar size={10} /> {formatDate(project.dateDebut)} → {formatDate(project.dateFin)}</span>
                            <span className="font-semibold text-violet-600">{formatCurrency(project.montantHT)}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!isActive && (
                            <button className="text-xs font-medium text-violet-600 hover:bg-violet-50 px-3 py-2 rounded-lg transition-colors">
                              Activer
                            </button>
                          )}
                          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                            <Edit3 size={14} />
                          </button>
                          <button className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ======= UTILISATEURS ======= */}
          {activeTab === 'utilisateurs' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Gestion des Utilisateurs</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{users.length} comptes — {users.filter(u => u.status === 'actif').length} actifs</p>
                </div>
                <button
                  onClick={() => setShowAddUserModal(!showAddUserModal)}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
                >
                  <Plus size={16} /> Ajouter Utilisateur
                </button>
              </div>

              {showAddUserModal && (
                <div className="bg-white rounded-2xl border-2 border-violet-200 shadow-lg p-6 animate-fade-in">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                      <Plus size={16} className="text-violet-500" /> Nouvel Utilisateur
                    </h4>
                    <button onClick={() => setShowAddUserModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                      <X size={16} className="text-gray-400" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Nom complet</label>
                      <input type="text" placeholder="Ex: Ing. Ahmed..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Email</label>
                      <input type="email" placeholder="email@entreprise.ma" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Rôle</label>
                      <select className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500">
                        {Object.entries(roleLabels).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Téléphone</label>
                      <input type="tel" placeholder="+212 6..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => { setShowAddUserModal(false); handleSave(); }} className="bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-violet-200">
                      <span className="flex items-center gap-2"><Save size={14} /> Créer l'Utilisateur</span>
                    </button>
                    <button onClick={() => setShowAddUserModal(false)} className="bg-gray-100 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-200">
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {/* Users List */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50/50 border-b border-gray-100">
                        <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Utilisateur</th>
                        <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Rôle</th>
                        <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Contact</th>
                        <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                        <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Dernière Connexion</th>
                        <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-blue-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                {user.nom.split(' ').map(n => n[0]).slice(0, 2).join('')}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900 text-sm">{user.nom}</p>
                                <p className="text-[10px] text-gray-400">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', roleColors[user.role])}>
                              {roleLabels[user.role]}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-500 text-xs hidden md:table-cell">{user.telephone}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', user.status === 'actif' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500')}>
                              {user.status === 'actif' ? '● Actif' : '○ Inactif'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-500 text-xs hidden lg:table-cell">
                            <span className="flex items-center gap-1"><Clock size={10} /> {formatDate(user.derniereConnexion)}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button className="p-1.5 hover:bg-violet-50 rounded-lg text-violet-500"><Edit3 size={14} /></button>
                              <button className="p-1.5 hover:bg-red-50 rounded-lg text-red-400"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Rôles & Permissions */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                  <Shield size={16} className="text-violet-500" />
                  Matrice des Permissions
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="py-2 px-3 text-left font-semibold text-gray-500">Module</th>
                        <th className="py-2 px-3 text-center font-semibold text-violet-600">Admin</th>
                        <th className="py-2 px-3 text-center font-semibold text-blue-600">Ingénieur</th>
                        <th className="py-2 px-3 text-center font-semibold text-green-600">Métreur</th>
                        <th className="py-2 px-3 text-center font-semibold text-amber-600">Chef Chantier</th>
                        <th className="py-2 px-3 text-center font-semibold text-rose-600">Comptable</th>
                      </tr>
                    </thead>
                    <tbody>
                      {['Tableau de bord', 'BPU', 'Métré', 'Décomptes', 'Ordres Service', 'Avenants', 'Suivi Financier', 'Rapports', 'État des lieux', 'Documents', 'Paramètres'].map((module, idx) => (
                        <tr key={idx} className="border-b border-gray-50">
                          <td className="py-2 px-3 font-medium text-gray-700">{module}</td>
                          <td className="py-2 px-3 text-center"><CheckCircle2 size={14} className="text-green-500 mx-auto" /></td>
                          <td className="py-2 px-3 text-center">{idx <= 8 ? <CheckCircle2 size={14} className="text-green-500 mx-auto" /> : <span className="text-gray-300">—</span>}</td>
                          <td className="py-2 px-3 text-center">{[0, 1, 2, 8, 9].includes(idx) ? <CheckCircle2 size={14} className="text-green-500 mx-auto" /> : <span className="text-gray-300">—</span>}</td>
                          <td className="py-2 px-3 text-center">{[0, 2, 8, 9].includes(idx) ? <CheckCircle2 size={14} className="text-green-500 mx-auto" /> : <span className="text-gray-300">—</span>}</td>
                          <td className="py-2 px-3 text-center">{[0, 3, 5, 6, 7].includes(idx) ? <CheckCircle2 size={14} className="text-green-500 mx-auto" /> : <span className="text-gray-300">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======= NOTIFICATIONS ======= */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Mail size={16} className="text-violet-500" />
                  Notifications par Email
                </h3>
                <div className="space-y-4">
                  {[
                    { key: 'emailDecompte', label: 'Nouveau décompte créé/validé/payé', desc: 'Recevoir un email à chaque changement de statut de décompte' },
                    { key: 'emailOS', label: 'Nouvel ordre de service', desc: 'Notification email pour chaque OS émis' },
                    { key: 'emailAvenant', label: 'Nouvel avenant soumis', desc: 'Alerte email pour les avenants au marché' },
                    { key: 'emailRapport', label: 'Rapport automatique généré', desc: 'Email avec lien de téléchargement du rapport' },
                    { key: 'emailAgenda', label: 'Rendez-vous planifiés', desc: 'Emails pour chaque nouveau rendez-vous du carnet/agenda' },
                    { key: 'emailNotes', label: 'Notes internes', desc: 'Emails lors de la création de notes prioritaires' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => setNotifSettings({ ...notifSettings, [item.key]: !notifSettings[item.key as keyof typeof notifSettings] })}
                        className={cn('w-12 h-6 rounded-full transition-colors flex items-center px-0.5', notifSettings[item.key as keyof typeof notifSettings] ? 'bg-violet-500' : 'bg-gray-200')}
                      >
                        <div className={cn('w-5 h-5 bg-white rounded-full shadow-sm transition-transform', notifSettings[item.key as keyof typeof notifSettings] ? 'translate-x-6' : 'translate-x-0')} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Bell size={16} className="text-blue-500" />
                  Notifications Push & Alertes
                </h3>
                <div className="space-y-4">
                  {[
                    { key: 'pushRetard', label: 'Alerte retard d\'avancement', desc: 'Notification si l\'avancement est inférieur au temps écoulé' },
                    { key: 'pushPaiement', label: 'Rappel paiement en attente', desc: 'Alerte si un décompte dépasse 60 jours sans paiement' },
                    { key: 'pushDocument', label: 'Nouveau document uploadé', desc: 'Notification pour tout nouveau document ajouté' },
                    { key: 'pushAgenda', label: 'Rendez-vous & agenda', desc: 'Alertes push pour les rendez-vous du carnet/agenda' },
                    { key: 'pushNotes', label: 'Notes prioritaires', desc: 'Alertes push sur les notes internes prioritaires' },
                    { key: 'rappelHebdo', label: 'Rappel hebdomadaire', desc: 'Résumé hebdomadaire des activités du marché' },
                    { key: 'rappelMensuel', label: 'Rapport mensuel automatique', desc: 'Génération et envoi automatique du rapport mensuel' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => setNotifSettings({ ...notifSettings, [item.key]: !notifSettings[item.key as keyof typeof notifSettings] })}
                        className={cn('w-12 h-6 rounded-full transition-colors flex items-center px-0.5', notifSettings[item.key as keyof typeof notifSettings] ? 'bg-blue-500' : 'bg-gray-200')}
                      >
                        <div className={cn('w-5 h-5 bg-white rounded-full shadow-sm transition-transform', notifSettings[item.key as keyof typeof notifSettings] ? 'translate-x-6' : 'translate-x-0')} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ======= SÉCURITÉ ======= */}
          {activeTab === 'securite' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Lock size={16} className="text-violet-500" />
                  Changer le Mot de Passe
                </h3>
                <div className="max-w-md space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Mot de passe actuel</label>
                    <div className="relative">
                      <input type={showPasswordField ? 'text' : 'password'} placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                      <button onClick={() => setShowPasswordField(!showPasswordField)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPasswordField ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Nouveau mot de passe</label>
                    <input type="password" placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Confirmer le mot de passe</label>
                    <input type="password" placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500" />
                  </div>
                  <button className="bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-violet-200">
                    Mettre à jour
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                  <Shield size={16} className="text-blue-500" />
                  Historique des Connexions
                </h3>
                <div className="space-y-3">
                  {[
                    { date: '31/12/2024 14:32', ip: '196.12.45.***', appareil: 'Chrome — Windows', lieu: 'Casablanca' },
                    { date: '30/12/2024 09:15', ip: '196.12.45.***', appareil: 'Safari — iPhone', lieu: 'Casablanca' },
                    { date: '29/12/2024 16:48', ip: '105.67.12.***', appareil: 'Chrome — MacOS', lieu: 'Rabat' },
                    { date: '28/12/2024 08:30', ip: '196.12.45.***', appareil: 'Chrome — Windows', lieu: 'Casablanca' },
                  ].map((session, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                          <CheckCircle2 size={14} className="text-green-500" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-900">{session.appareil}</p>
                          <p className="text-[10px] text-gray-400">{session.date} — {session.lieu}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono">{session.ip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ======= APPARENCE ======= */}
          {activeTab === 'apparence' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Palette size={16} className="text-violet-500" />
                  Thème & Couleurs
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { name: 'Violet / Bleu', colors: ['#7c3aed', '#3b82f6'], active: true },
                    { name: 'Bleu / Cyan', colors: ['#2563eb', '#06b6d4'], active: false },
                    { name: 'Vert / Teal', colors: ['#059669', '#14b8a6'], active: false },
                  ].map((theme, idx) => (
                    <button key={idx} className={cn('p-4 rounded-xl border-2 transition-all text-left', theme.active ? 'border-violet-400 bg-violet-50' : 'border-gray-200 hover:border-gray-300')}>
                      <div className="flex gap-2 mb-3">
                        {theme.colors.map((color, ci) => (
                          <div key={ci} className="w-8 h-8 rounded-lg shadow-sm" style={{ backgroundColor: color }} />
                        ))}
                      </div>
                      <p className="text-sm font-semibold text-gray-900">{theme.name}</p>
                      {theme.active && <p className="text-[10px] text-violet-600 font-medium mt-0.5">Thème actif</p>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Globe size={16} className="text-blue-500" />
                  Langue & Format
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Langue</label>
                    <select className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500">
                      <option value="fr">🇫🇷 Français</option>
                      <option value="ar">🇲🇦 العربية</option>
                      <option value="en">🇬🇧 English</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Format date</label>
                    <select className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500">
                      <option>DD/MM/YYYY</option>
                      <option>MM/DD/YYYY</option>
                      <option>YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======= DONNÉES ======= */}
          {activeTab === 'donnees' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <HardDrive size={16} className="text-violet-500" />
                  Sauvegarde & Restauration
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-violet-50 to-blue-50 rounded-xl p-5 border border-violet-100">
                    <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center mb-3">
                      <Download size={22} className="text-violet-600" />
                    </div>
                    <h4 className="font-bold text-gray-900 text-sm mb-1">Exporter les Données</h4>
                    <p className="text-xs text-gray-500 mb-4">Télécharger une sauvegarde complète (BPU, Métré, Décomptes, Documents)</p>
                    <button className="w-full bg-gradient-to-r from-violet-600 to-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-violet-200">
                      Exporter JSON / Excel
                    </button>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-3">
                      <Upload size={22} className="text-green-600" />
                    </div>
                    <h4 className="font-bold text-gray-900 text-sm mb-1">Importer des Données</h4>
                    <p className="text-xs text-gray-500 mb-4">Restaurer à partir d'un fichier de sauvegarde ou importer un BPU</p>
                    <button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-green-200">
                      Importer un Fichier
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                  <Database size={16} className="text-blue-500" />
                  Statistiques de Stockage
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Articles BPU', count: 30, size: '0.2 MB', color: 'bg-violet-500' },
                    { label: 'Pages Métré', count: 4, size: '0.1 MB', color: 'bg-blue-500' },
                    { label: 'Décomptes', count: 4, size: '0.3 MB', color: 'bg-green-500' },
                    { label: 'Documents', count: 12, size: '78.4 MB', color: 'bg-amber-500' },
                    { label: 'Rapports générés', count: 8, size: '24.1 MB', color: 'bg-rose-500' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className={cn('w-3 h-3 rounded-full', item.color)} />
                      <span className="text-sm text-gray-700 flex-1">{item.label}</span>
                      <span className="text-xs text-gray-500">{item.count} éléments</span>
                      <span className="text-xs font-semibold text-gray-900 w-20 text-right">{item.size}</span>
                    </div>
                  ))}
                  <div className="pt-3 mt-2 border-t border-gray-200 flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-700">Total utilisé</span>
                    <span className="text-sm font-black text-violet-700">103.1 MB</span>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
                <h3 className="text-sm font-bold text-red-800 flex items-center gap-2 mb-4">
                  <AlertTriangle size={16} className="text-red-600" />
                  Zone Danger
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium text-red-800">Réinitialiser les données</p>
                      <p className="text-xs text-red-500">Supprimer toutes les données du projet actif</p>
                    </div>
                    <button className="text-xs font-semibold text-red-600 hover:bg-red-100 px-3 py-2 rounded-lg border border-red-200 transition-colors">
                      Réinitialiser
                    </button>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium text-red-800">Supprimer le compte</p>
                      <p className="text-xs text-red-500">Action irréversible — toutes les données seront perdues</p>
                    </div>
                    <button className="text-xs font-semibold text-white bg-red-500 hover:bg-red-600 px-3 py-2 rounded-lg transition-colors">
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
