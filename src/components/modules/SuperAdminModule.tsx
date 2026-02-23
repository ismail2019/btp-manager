import React, { useState } from 'react';
import { 
  Users, 
  CreditCard, 
  TrendingUp, 
  AlertTriangle, 
  Search, 
  MoreVertical,
  CheckCircle,
  XCircle,
  Shield,
  Activity,
  Download,
  LogOut,
  MessageSquare,
  Lock,
  Edit,
  Save,
  X,
  Plus
} from 'lucide-react';
import { formatCurrency } from '../../utils/format';

// Types pour le SaaS
type PlanType = 'trial' | 'pro' | 'enterprise';
type Status = 'active' | 'suspended' | 'expired' | 'pending' | 'trial';

interface PlanConfig {
  id: string;
  type: PlanType;
  name: string;
  price: number;
  features: string[];
  isPopular?: boolean;
  color: 'blue' | 'purple' | 'gray';
}

interface Tenant {
  id: string;
  name: string;
  contactName: string;
  email: string;
  plan: PlanType;
  status: Status;
  usersCount: number;
  diskUsage: string;
  joinedDate: string;
  renewalDate: string;
  mrr: number;
}

interface Invoice {
  id: string;
  tenantId: string;
  tenantName: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'overdue';
  plan: string;
}

interface Ticket {
  id: string;
  tenantName: string;
  subject: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'closed' | 'pending';
  date: string;
  lastMessage: string;
}

interface AuditLog {
  id: string;
  action: string;
  user: string;
  date: string;
  ip: string;
  details: string;
}

// Données simulées
const initialTenants: Tenant[] = [
  { id: '1', name: 'Bati-Maroc S.A.R.L', contactName: 'Ahmed Alami', email: 'direction@batimaroc.ma', plan: 'enterprise', status: 'active', usersCount: 12, diskUsage: '4.2 GB', joinedDate: '2023-11-15', renewalDate: '2024-11-15', mrr: 1500 },
  { id: '2', name: 'Travaux du Nord', contactName: 'Karim Tazi', email: 'k.tazi@tdn.ma', plan: 'pro', status: 'active', usersCount: 5, diskUsage: '1.1 GB', joinedDate: '2024-01-10', renewalDate: '2024-04-10', mrr: 500 },
  { id: '3', name: 'Atlas Construction', contactName: 'Sara Bennani', email: 'sara@atlas-const.ma', plan: 'trial', status: 'pending', usersCount: 2, diskUsage: '250 MB', joinedDate: '2024-03-25', renewalDate: '2024-04-01', mrr: 0 },
  { id: '4', name: 'SUD Building', contactName: 'Omar Fassi', email: 'omar@sudbuild.ma', plan: 'pro', status: 'suspended', usersCount: 4, diskUsage: '800 MB', joinedDate: '2023-12-01', renewalDate: '2024-03-01', mrr: 500 },
  { id: '5', name: 'Tech-BTP Solutions', contactName: 'Youssef Idrissi', email: 'contact@techbtp.ma', plan: 'enterprise', status: 'active', usersCount: 25, diskUsage: '12.5 GB', joinedDate: '2023-09-20', renewalDate: '2024-09-20', mrr: 1500 }
];

const mockInvoices: Invoice[] = [
  { id: 'INV-2024-001', tenantId: '1', tenantName: 'Bati-Maroc S.A.R.L', amount: 1500, date: '2024-03-01', status: 'paid', plan: 'Enterprise' },
  { id: 'INV-2024-002', tenantId: '2', tenantName: 'Travaux du Nord', amount: 500, date: '2024-03-05', status: 'paid', plan: 'Pro' },
  { id: 'INV-2024-003', tenantId: '4', tenantName: 'SUD Building', amount: 500, date: '2024-03-01', status: 'overdue', plan: 'Pro' },
  { id: 'INV-2024-004', tenantId: '5', tenantName: 'Tech-BTP Solutions', amount: 1500, date: '2024-02-20', status: 'paid', plan: 'Enterprise' },
];

const mockTickets: Ticket[] = [
  { id: 'T-102', tenantName: 'Bati-Maroc S.A.R.L', subject: 'Problème export PDF', priority: 'high', status: 'open', date: '2024-03-10', lastMessage: 'Le logo ne s\'affiche pas...' },
  { id: 'T-101', tenantName: 'Atlas Construction', subject: 'Question sur le module RH', priority: 'low', status: 'closed', date: '2024-03-08', lastMessage: 'Merci pour votre aide.' },
  { id: 'T-103', tenantName: 'Travaux du Nord', subject: 'Erreur connexion', priority: 'medium', status: 'pending', date: '2024-03-09', lastMessage: 'En attente de logs.' },
];

const mockAuditLogs: AuditLog[] = [
  { id: 'L-001', action: 'Connexion Admin', user: 'admin@btp-app.ma', date: '2024-03-10 09:00:00', ip: '192.168.1.1', details: 'Connexion réussie via mot de passe' },
  { id: 'L-002', action: 'Suspension Client', user: 'admin@btp-app.ma', date: '2024-03-09 14:30:00', ip: '192.168.1.1', details: 'Client SUD Building suspendu pour impayé' },
  { id: 'L-003', action: 'Modification Plan', user: 'admin@btp-app.ma', date: '2024-03-08 11:15:00', ip: '192.168.1.1', details: 'Plan Pro mis à jour : +50 DH' },
];

// Configuration des plans
const initialPlans: PlanConfig[] = [
  {
    id: 'plan-pro',
    type: 'pro',
    name: 'Professionnel',
    price: 500,
    features: [
      'Jusqu\'à 10 utilisateurs',
      '5 Projets actifs',
      'Support Email',
      'Export PDF & Excel',
      'Module RH inclus'
    ],
    isPopular: true,
    color: 'blue'
  },
  {
    id: 'plan-ent',
    type: 'enterprise',
    name: 'Entreprise',
    price: 1500,
    features: [
      'Utilisateurs Illimités',
      'Projets Illimités',
      'Support Prioritaire 24/7',
      'Marque Blanche',
      'API Access',
      'Audit Logs'
    ],
    color: 'purple'
  },
  {
    id: 'plan-trial',
    type: 'trial',
    name: 'Essai Gratuit',
    price: 0,
    features: [
      '1 Utilisateur',
      '1 Projet',
      'Accès complet 7 jours',
      'Pas de CB requise'
    ],
    color: 'gray'
  }
];

interface SuperAdminModuleProps {
  onLogout: () => void;
}

const SuperAdminModule: React.FC<SuperAdminModuleProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'plans' | 'billing' | 'support' | 'audit'>('dashboard');
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);
  const [plans, setPlans] = useState<PlanConfig[]>(initialPlans);
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // KPIs Calculés
  const totalMRR = tenants.reduce((acc, curr) => curr.status === 'active' ? acc + curr.mrr : acc, 0);
  const totalUsers = tenants.reduce((acc, curr) => acc + curr.usersCount, 0);
  const activeTenants = tenants.filter(t => t.status === 'active').length;
  const trialTenants = tenants.filter(t => t.plan === 'trial').length;

  const handleStatusChange = (id: string, newStatus: Status) => {
    setTenants(tenants.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const getStatusBadge = (status: Status) => {
    switch(status) {
      case 'active': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Actif</span>;
      case 'suspended': return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">Suspendu</span>;
      case 'trial': return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">Essai</span>;
      case 'pending': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">En attente</span>;
      default: return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">Expiré</span>;
    }
  };

  const getPlanBadge = (plan: PlanType) => {
    switch(plan) {
      case 'enterprise': return <span className="flex items-center text-purple-600 font-bold"><Shield size={14} className="mr-1"/> Entreprise</span>;
      case 'pro': return <span className="flex items-center text-blue-600 font-bold"><Activity size={14} className="mr-1"/> Pro</span>;
      default: return <span className="text-gray-500">Essai Gratuit</span>;
    }
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    setPlans(plans.map(p => p.id === editingPlan.id ? editingPlan : p));
    setEditingPlan(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800">
      {/* Top Bar Super Admin */}
      <div className="bg-slate-900 text-white h-16 flex items-center justify-between px-6 shadow-md fixed w-full z-50">
        <div className="flex items-center gap-3">
          <div className="bg-purple-500 p-2 rounded-lg">
            <Shield size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide">SaaS Admin Panel</h1>
            <p className="text-xs text-slate-400">Administration Globale</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-300">admin@btp-app.ma</span>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded text-sm transition-colors"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Sidebar & Content */}
      <div className="pt-16 flex min-h-screen">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 fixed h-full z-40 overflow-y-auto">
          <div className="p-4 space-y-2">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 mt-2">Principal</div>
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'text-slate-600 hover:bg-gray-50'}`}
            >
              <TrendingUp size={20} />
              Tableau de Bord
            </button>
            <button 
              onClick={() => setActiveTab('clients')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'clients' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'text-slate-600 hover:bg-gray-50'}`}
            >
              <Users size={20} />
              Gestion Clients
            </button>
            
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 mt-6">Finance & Offres</div>
            <button 
              onClick={() => setActiveTab('billing')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'billing' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'text-slate-600 hover:bg-gray-50'}`}
            >
              <CreditCard size={20} />
              Facturation SaaS
            </button>
            <button 
              onClick={() => setActiveTab('plans')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'plans' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'text-slate-600 hover:bg-gray-50'}`}
            >
              <Activity size={20} />
              Plans & Tarifs
            </button>

            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 mt-6">Support & Sécurité</div>
            <button 
              onClick={() => setActiveTab('support')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'support' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'text-slate-600 hover:bg-gray-50'}`}
            >
              <MessageSquare size={20} />
              Tickets Support
            </button>
            <button 
              onClick={() => setActiveTab('audit')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'audit' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'text-slate-600 hover:bg-gray-50'}`}
            >
              <Lock size={20} />
              Audit Logs
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="ml-64 flex-1 p-8">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-slate-800">Vue d'ensemble</h2>
              
              {/* KPIs */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-slate-500 font-medium">MRR (Revenu Mensuel)</p>
                      <h3 className="text-3xl font-bold text-slate-800 mt-2">{formatCurrency(totalMRR)}</h3>
                      <p className="text-xs text-green-600 flex items-center mt-1">
                        <TrendingUp size={12} className="mr-1" /> +12% ce mois
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <CreditCard className="text-green-600" size={24} />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-slate-500 font-medium">Clients Actifs</p>
                      <h3 className="text-3xl font-bold text-slate-800 mt-2">{activeTenants}</h3>
                      <p className="text-xs text-slate-400 mt-1">Sur {tenants.length} total</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <Users className="text-blue-600" size={24} />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-slate-500 font-medium">Utilisateurs Totaux</p>
                      <h3 className="text-3xl font-bold text-slate-800 mt-2">{totalUsers}</h3>
                      <p className="text-xs text-slate-400 mt-1">Licences actives</p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <Activity className="text-purple-600" size={24} />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-slate-500 font-medium">Essais en cours</p>
                      <h3 className="text-3xl font-bold text-slate-800 mt-2">{trialTenants}</h3>
                      <p className="text-xs text-orange-600 mt-1">À convertir</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <AlertTriangle className="text-orange-600" size={24} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Derniers Inscrits Table */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-semibold text-lg">Dernières Activités</h3>
                  <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">Voir tout</button>
                </div>
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-medium">
                    <tr>
                      <th className="px-6 py-3 text-left">Entreprise</th>
                      <th className="px-6 py-3 text-left">Plan</th>
                      <th className="px-6 py-3 text-left">Date Inscription</th>
                      <th className="px-6 py-3 text-left">Statut</th>
                      <th className="px-6 py-3 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tenants.slice(0, 5).map(tenant => (
                      <tr key={tenant.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-slate-800">{tenant.name}</p>
                            <p className="text-xs text-gray-500">{tenant.contactName}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">{getPlanBadge(tenant.plan)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{tenant.joinedDate}</td>
                        <td className="px-6 py-4">{getStatusBadge(tenant.status)}</td>
                        <td className="px-6 py-4 text-right font-medium text-slate-800">{tenant.mrr > 0 ? formatCurrency(tenant.mrr) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'clients' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Gestion des Clients</h2>
                <div className="flex gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                    <Download size={16} /> Exporter CSV
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700">
                    <Users size={16} /> Ajouter Client
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="Rechercher une entreprise, un email..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option value="all">Tous les statuts</option>
                    <option value="active">Actifs</option>
                    <option value="suspended">Suspendus</option>
                  </select>
                  <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option value="all">Tous les plans</option>
                    <option value="enterprise">Entreprise</option>
                    <option value="pro">Pro</option>
                    <option value="trial">Essai</option>
                  </select>
                </div>
              </div>

              {/* Client List */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-medium">
                    <tr>
                      <th className="px-6 py-3 text-left">Entreprise</th>
                      <th className="px-6 py-3 text-left">Contact</th>
                      <th className="px-6 py-3 text-left">Plan</th>
                      <th className="px-6 py-3 text-left">Utilisateurs</th>
                      <th className="px-6 py-3 text-left">Statut</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tenants
                      .filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.email.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map(tenant => (
                      <tr key={tenant.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-slate-800">{tenant.name}</p>
                            <p className="text-xs text-gray-500">ID: {tenant.id}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm text-slate-800">{tenant.contactName}</p>
                            <p className="text-xs text-gray-500">{tenant.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">{getPlanBadge(tenant.plan)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{tenant.usersCount} / {tenant.plan === 'enterprise' ? 'Illimité' : '10'}</td>
                        <td className="px-6 py-4">{getStatusBadge(tenant.status)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {tenant.status === 'active' ? (
                              <button 
                                onClick={() => handleStatusChange(tenant.id, 'suspended')}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                title="Suspendre l'accès"
                              >
                                <XCircle size={18} />
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleStatusChange(tenant.id, 'active')}
                                className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                                title="Réactiver l'accès"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
                              <MoreVertical size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'plans' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Configuration des Plans</h2>
                <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700">
                  <Plus size={16} /> Nouveau Plan
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map(plan => (
                  <div 
                    key={plan.id} 
                    className={`bg-white border rounded-xl p-6 relative transition-all hover:shadow-lg ${
                      plan.type === 'enterprise' ? 'border-purple-500 shadow-md' : 'border-gray-200'
                    }`}
                  >
                    {plan.isPopular && (
                      <div className="absolute top-0 right-0 bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                        POPULAIRE
                      </div>
                    )}
                    <h3 className={`text-lg font-bold ${plan.type === 'enterprise' ? 'text-purple-700' : 'text-slate-800'}`}>
                      {plan.name}
                    </h3>
                    <div className="mt-4 flex items-baseline">
                      <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
                      <span className="text-xl text-slate-500 font-medium ml-1">DH /mois</span>
                    </div>
                    <ul className="mt-6 space-y-4 text-sm text-gray-600 min-h-[160px]">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start">
                          <CheckCircle size={16} className="text-green-500 mr-2 mt-0.5 shrink-0"/> 
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <button 
                      onClick={() => setEditingPlan(plan)}
                      className={`mt-8 w-full py-2 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
                        plan.type === 'enterprise' 
                          ? 'bg-purple-600 text-white hover:bg-purple-700' 
                          : 'bg-gray-50 text-gray-800 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <Edit size={16} /> Modifier
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-slate-800">Facturation SaaS</h2>
              
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-medium">
                    <tr>
                      <th className="px-6 py-3 text-left">Facture N°</th>
                      <th className="px-6 py-3 text-left">Client</th>
                      <th className="px-6 py-3 text-left">Plan</th>
                      <th className="px-6 py-3 text-left">Date</th>
                      <th className="px-6 py-3 text-right">Montant</th>
                      <th className="px-6 py-3 text-center">Statut</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {mockInvoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-mono text-sm text-slate-600">{inv.id}</td>
                        <td className="px-6 py-4 font-medium text-slate-800">{inv.tenantName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{inv.plan}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{inv.date}</td>
                        <td className="px-6 py-4 text-right font-bold text-slate-800">{formatCurrency(inv.amount)}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            inv.status === 'paid' ? 'bg-green-100 text-green-700' : 
                            inv.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {inv.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-blue-600 hover:underline text-sm flex items-center justify-end gap-1">
                            <Download size={14} /> PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'support' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-slate-800">Tickets Support</h2>
              
              <div className="grid gap-4">
                {mockTickets.map(ticket => (
                  <div key={ticket.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className={`p-2 rounded-lg h-fit ${
                          ticket.priority === 'high' ? 'bg-red-100 text-red-600' : 
                          ticket.priority === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          <AlertTriangle size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{ticket.subject}</h4>
                          <p className="text-sm text-slate-500">{ticket.tenantName} • {ticket.date}</p>
                          <p className="text-sm text-slate-700 mt-2 bg-gray-50 p-2 rounded">{ticket.lastMessage}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          ticket.status === 'open' ? 'bg-green-100 text-green-700' :
                          ticket.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {ticket.status.toUpperCase()}
                        </span>
                        <button className="px-3 py-1.5 bg-purple-600 text-white text-xs rounded hover:bg-purple-700">
                          Répondre
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-slate-800">Logs de Sécurité</h2>
              
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-slate-500 uppercase font-medium">
                    <tr>
                      <th className="px-6 py-3 text-left">Date</th>
                      <th className="px-6 py-3 text-left">Utilisateur</th>
                      <th className="px-6 py-3 text-left">Action</th>
                      <th className="px-6 py-3 text-left">Détails</th>
                      <th className="px-6 py-3 text-right">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {mockAuditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-slate-600">{log.date}</td>
                        <td className="px-6 py-3 font-medium text-slate-800">{log.user}</td>
                        <td className="px-6 py-3">
                          <span className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">{log.action}</span>
                        </td>
                        <td className="px-6 py-3 text-slate-600">{log.details}</td>
                        <td className="px-6 py-3 text-right font-mono text-xs text-slate-500">{log.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-slate-800">Modifier le Plan</h3>
              <button 
                onClick={() => setEditingPlan(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSavePlan} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du Plan</label>
                <input 
                  type="text" 
                  value={editingPlan.name}
                  onChange={e => setEditingPlan({...editingPlan, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix Mensuel (DH)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={editingPlan.price}
                    onChange={e => setEditingPlan({...editingPlan, price: Number(e.target.value)})}
                    className="w-full px-3 py-2 pl-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">DH</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fonctionnalités (une par ligne)</label>
                <textarea 
                  value={editingPlan.features.join('\n')}
                  onChange={e => setEditingPlan({...editingPlan, features: e.target.value.split('\n')})}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-sm font-mono"
                  placeholder="Liste des fonctionnalités..."
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="isPopular"
                  checked={editingPlan.isPopular || false}
                  onChange={e => setEditingPlan({...editingPlan, isPopular: e.target.checked})}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="isPopular" className="text-sm text-gray-700 select-none">Marquer comme "Populaire"</label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-50 mt-6">
                <button 
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                >
                  <Save size={18} />
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminModule;
