import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MeasurementProvider } from './contexts/MeasurementContext';
import LoginPage from './components/LoginPage';
import LandingPage from './components/LandingPage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { PortfolioSidebar } from './components/PortfolioSidebar';

// Legacy Components Location (Named Exports)
import { Dashboard } from './components/Dashboard';
import { BPUModule } from './components/BPUModule';
import { MetreModule } from './components/MetreModule';
import { DecomptesModule } from './components/DecomptesModule';
import { OrdresServiceModule } from './components/OrdresServiceModule';
import { AvenantsModule } from './components/AvenantsModule';
import { EtatLieuxModule } from './components/EtatLieuxModule';
import { DocumentsModule } from './components/DocumentsModule';
import { SuiviFinancierModule } from './components/SuiviFinancierModule';
import { RapportsModule } from './components/RapportsModule';
import { ParametresModule } from './components/ParametresModule';
import { EtatQuantitesModule } from './components/EtatQuantitesModule';

// New Modules Location (Default or Named Exports)
import { AttachementModule } from './components/modules/AttachementModule';
import PortefeuilleModule from './components/modules/PortefeuilleModule';
import AppelsOffresModule from './components/modules/AppelsOffresModule';
import CautionnementsModule from './components/modules/CautionnementsModule';
import EntreprisesModule from './components/modules/EntreprisesModule';
import RhModule from './components/modules/RhModule';
import ParcAutoModule from './components/modules/ParcAutoModule';
import SuperAdminModule from './components/modules/SuperAdminModule';
import DepensesModule from './components/modules/DepensesModule';
import MaterialsModule from './components/modules/MaterialsModule';
import EquipmentModule from './components/modules/EquipmentModule';
import CrmModule from './components/modules/CrmModule';
import GlobalSuiviFinancierModule from './components/modules/GlobalSuiviFinancierModule';
import HseModule from './components/modules/HseModule';
import AchatsCommandesModule from './components/modules/AchatsCommandesModule';
import { JournalChantierModule } from './components/modules/JournalChantierModule';

// Data
import { currentProject } from './data/mockData';
import { MOCK_USERS, canWrite } from './utils/permissions';

export type TabId = 'dashboard' | 'bpu' | 'metre' | 'attachements' | 'decomptes' | 'ordres' | 'avenants' | 'cautions' | 'entreprises' | 'rh' | 'parc' | 'etat' | 'documents' | 'crm' | 'suivi' | 'rapports' | 'parametres' | 'ao' | 'depenses' | 'achats'   | 'etat-quantites' | 'materiaux' | 'equipements' | 'hse' | 'journal';
type AppMode = 'portfolio' | 'market';

function AuthenticatedApp() {
  const { currentUser, signOut } = useAuth();
  const [mode, setMode] = useState<AppMode>('portfolio');
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check for Super Admin - safe access
  const userEmail = (currentUser as any)?.email;
  if (userEmail === 'admin@btp-app.ma') {
    return <SuperAdminModule onLogout={signOut} />;
  }

  // Simulation of Roles based on Firebase User Email
  const appUser = {
    ...MOCK_USERS[0],
    email: userEmail || MOCK_USERS[0].email,
    name: (currentUser as any)?.displayName || 'Utilisateur Connecté',
    avatar: (currentUser as any)?.photoURL || MOCK_USERS[0].avatar,
    role: (userEmail?.includes('admin') ? 'admin' : 'ingenieur') as any
  };

  const handleSelectMarket = () => {
    setMode('market');
    setActiveTab('dashboard');
  };

  const handleHeaderNavigate = (target: 'profile' | 'projects' | 'settings') => {
    if (target === 'settings') {
      setMode('market');
      setActiveTab('parametres');
      return;
    }
    if (target === 'projects') {
      setMode('portfolio');
      setActiveTab('dashboard');
      return;
    }
    setMode('market');
    setActiveTab('dashboard');
  };

  const handleBackToPortfolio = () => {
    setMode('portfolio');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'bpu': return <BPUModule readOnly={!canWrite(appUser.role, 'bpu')} />;
      case 'metre': return <MetreModule />;
      case 'attachements': return <AttachementModule />;
      case 'decomptes': return <DecomptesModule />;
      case 'ordres': return <OrdresServiceModule />;
      case 'avenants': return <AvenantsModule />;
      case 'cautions': return <CautionnementsModule currentProject={currentProject} />;
      case 'entreprises': return <EntreprisesModule />;
      case 'rh': return <RhModule readOnly={!canWrite(appUser.role, 'rh')} />;
      case 'parc': return <ParcAutoModule />;
      case 'etat': return <EtatLieuxModule />;
      case 'documents': return <DocumentsModule />;
      case 'crm': return <CrmModule />;
      case 'suivi': return <SuiviFinancierModule />;
      case 'depenses': return <DepensesModule />;
      case 'achats': return <AchatsCommandesModule />;
      case 'materiaux': return <MaterialsModule />;
      case 'equipements': return <EquipmentModule />;
      case 'etat-quantites': return <EtatQuantitesModule />;
      case 'rapports': return <RapportsModule scope="market" />;
      case 'hse': return <HseModule />;
      case 'journal': return <JournalChantierModule />;
      case 'parametres': return <ParametresModule />;
      default: return <Dashboard />;
    }
  };

  if (mode === 'portfolio') {
    const handlePortfolioNavigate = (target: 'profile' | 'projects' | 'settings') => {
      if (target === 'settings') {
        setActiveTab('parametres');
        return;
      }
      if (target === 'profile') {
        setActiveTab('dashboard');
        return;
      }
      setActiveTab('dashboard');
    };

    const renderPortfolioContent = () => {
      switch (activeTab) {
        case 'ao':
          return <AppelsOffresModule />;
        case 'documents':
          return <DocumentsModule />;
        case 'crm':
          return <CrmModule />;
        case 'rapports':
          return <RapportsModule scope="portfolio" />;
        case 'suivi':
          return <GlobalSuiviFinancierModule />;
        case 'depenses':
          return <DepensesModule />;
        case 'achats':
          return <AchatsCommandesModule />;
        case 'rh':
          return <RhModule readOnly={!canWrite(appUser.role, 'rh')} />;
        case 'parc':
          return <ParcAutoModule />;
        case 'materiaux':
          return <MaterialsModule />;
        case 'equipements':
          return <EquipmentModule />;
        case 'entreprises':
          return <EntreprisesModule />;
        case 'decomptes':
          return <DecomptesModule />;
        case 'hse':
          return <HseModule />;
        case 'parametres':
          return <ParametresModule />;
        case 'dashboard':
        default:
          return <PortefeuilleModule onSelectMarket={handleSelectMarket} />;
      }
    };

    return (
      <div className="flex h-screen bg-gray-50 font-sans text-slate-800 overflow-hidden">
        <PortfolioSidebar
          activeTab={activeTab}
          setActiveTab={(tab) => setActiveTab(tab as TabId)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          user={appUser}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <Header 
            sidebarOpen={sidebarOpen} 
            setSidebarOpen={setSidebarOpen} 
            user={appUser}
            onSignOut={signOut}
            onNavigate={handlePortfolioNavigate}
          />

          <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-gray-50/50 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
            <div className="max-w-7xl mx-auto pb-10">
              {renderPortfolioContent()}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-slate-800 overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TabId)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onBackToPortfolio={handleBackToPortfolio}
        user={appUser}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen}
          user={appUser}
          onSignOut={signOut}
          onNavigate={handleHeaderNavigate}
        />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-gray-50/50 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          <div className="max-w-7xl mx-auto pb-10">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

function AppContent() {
  const { currentUser, loading } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <div className="text-gray-500 text-sm font-medium">Chargement de l'application...</div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    if (showLogin) {
      return <LoginPage onBack={() => setShowLogin(false)} />;
    }
    return <LandingPage onLoginClick={() => setShowLogin(true)} />;
  }

  return <AuthenticatedApp />;
}

export default function App() {
  return (
    <AuthProvider>
      <MeasurementProvider>
        <AppContent />
      </MeasurementProvider>
    </AuthProvider>
  );
}
