import { useState } from 'react';
import { 
  BarChart, 
  CheckCircle, 
  Users, 
  FileText, 
  Shield, 
  Truck,
  ArrowRight,
  Menu,
  X
} from 'lucide-react';
import SubscriptionForm from './SubscriptionForm';
import { useAuth } from '../contexts/AuthContext';

interface LandingPageProps {
  onLoginClick: () => void;
}

export default function LandingPage({ onLoginClick }: LandingPageProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro' | 'enterprise'>('free');
  const { login } = useAuth();

  const handleSubscribeClick = (plan: 'free' | 'pro' | 'enterprise') => {
    setSelectedPlan(plan);
    setShowSubscription(true);
  };

  const handleSubscriptionSuccess = async () => {
    // Auto-login after subscription (simulation)
    try {
        await login('user@new-company.com', 'password');
    } catch (e) {
        console.error("Auto-login failed", e);
        onLoginClick();
    }
    setShowSubscription(false);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/90 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <BarChart className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                BTP Manager
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">Fonctionnalités</a>
              <a href="#pricing" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">Tarifs</a>
              <button 
                onClick={onLoginClick}
                className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors"
              >
                Se connecter
              </button>
              <button 
                onClick={() => handleSubscribeClick('free')}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 transform hover:-translate-y-0.5"
              >
                Essai Gratuit
              </button>
            </div>

            <button 
              className="md:hidden p-2 text-gray-600"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute w-full bg-white border-b border-gray-100 p-4 flex flex-col gap-4 shadow-xl">
            <a href="#features" className="text-gray-600 py-2">Fonctionnalités</a>
            <a href="#pricing" className="text-gray-600 py-2">Tarifs</a>
            <button onClick={onLoginClick} className="text-indigo-600 font-semibold py-2 text-left">Se connecter</button>
            <button 
              onClick={() => handleSubscribeClick('free')}
              className="px-5 py-3 bg-indigo-600 text-white rounded-lg font-medium text-center"
            >
              Essai Gratuit
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden relative">
        <div className="absolute top-0 right-0 -z-10 opacity-10 transform translate-x-1/3 -translate-y-1/4">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-[800px] h-[800px] fill-indigo-600">
            <path d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-4.9C93.5,9.3,82.1,22.9,70.9,34.5C59.7,46.1,48.7,55.7,36.4,62.3C24.1,68.9,10.5,72.5,-2.2,76.3C-14.9,80.1,-26.7,84.1,-37.6,80.2C-48.5,76.4,-58.5,64.7,-67.6,52.3C-76.7,39.9,-84.9,26.8,-86.6,12.9C-88.3,-1,-83.5,-15.7,-75.4,-28.4C-67.3,-41.1,-55.9,-51.8,-43.4,-59.8C-30.9,-67.8,-17.3,-73.1,-2.9,-68.1C11.5,-63.1,23,-78.9,44.7,-76.4Z" transform="translate(100 100)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-semibold">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                </span>
                Nouveau : Module IA de prédiction des coûts
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 leading-[1.1]">
                Gérez vos chantiers <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                  comme un Pro
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 max-w-lg leading-relaxed">
                La plateforme tout-en-un pour les entreprises BTP au Maroc. 
                Métrés, Décomptes, RH, Parc Auto et Rentabilité en temps réel.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  onClick={() => handleSubscribeClick('free')}
                  className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  Commencer l'essai gratuit
                  <ArrowRight className="h-5 w-5" />
                </button>
                <button className="px-8 py-4 bg-white text-slate-700 border-2 border-slate-200 rounded-xl font-bold text-lg hover:border-indigo-600 hover:text-indigo-600 transition-all flex items-center justify-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">▶</span>
                  Voir la démo
                </button>
              </div>

              <div className="pt-8 flex items-center gap-8 text-sm font-medium text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Pas de carte bancaire
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Annulation à tout moment
                </div>
              </div>
            </div>

            <div className="relative lg:h-[600px] flex items-center justify-center">
              <div className="relative w-full max-w-lg lg:max-w-none">
                <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
                <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
                
                <div className="relative bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50 p-6 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="absolute top-4 right-4 flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <div className="mt-8 space-y-4">
                    <div className="h-8 bg-slate-100 rounded w-1/3"></div>
                    <div className="flex gap-4">
                        <div className="h-32 bg-indigo-50 rounded-xl flex-1 p-4 border border-indigo-100">
                            <div className="h-8 w-8 bg-indigo-200 rounded-full mb-2"></div>
                            <div className="h-4 w-16 bg-indigo-200 rounded mb-1"></div>
                            <div className="h-6 w-12 bg-indigo-300 rounded"></div>
                        </div>
                        <div className="h-32 bg-green-50 rounded-xl flex-1 p-4 border border-green-100">
                            <div className="h-8 w-8 bg-green-200 rounded-full mb-2"></div>
                            <div className="h-4 w-16 bg-green-200 rounded mb-1"></div>
                            <div className="h-6 w-12 bg-green-300 rounded"></div>
                        </div>
                    </div>
                    <div className="h-64 bg-slate-50 rounded-xl border border-slate-100 p-4 space-y-2">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="flex items-center gap-4 p-2 bg-white rounded-lg shadow-sm">
                                <div className="w-8 h-8 rounded bg-slate-200"></div>
                                <div className="flex-1 h-4 bg-slate-100 rounded"></div>
                                <div className="w-16 h-4 bg-slate-100 rounded"></div>
                            </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Tout ce dont vous avez besoin</h2>
            <p className="text-lg text-gray-600">Une suite d'outils puissants connectés entre eux pour piloter votre entreprise de A à Z.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                icon: <BarChart className="w-6 h-6 text-white" />, 
                color: "bg-blue-500",
                title: "Tableau de Bord DG", 
                desc: "Suivez le CA, les dépenses et la marge nette de chaque chantier en temps réel." 
              },
              { 
                icon: <FileText className="w-6 h-6 text-white" />, 
                color: "bg-indigo-500",
                title: "Métrés & Décomptes", 
                desc: "Générez vos factures (décomptes) automatiquement à partir des attachements validés." 
              },
              { 
                icon: <Users className="w-6 h-6 text-white" />, 
                color: "bg-purple-500",
                title: "RH & Paie", 
                desc: "Gestion des ouvriers, pointage quotidien et calcul automatique de la paie." 
              },
              { 
                icon: <Truck className="w-6 h-6 text-white" />, 
                color: "bg-orange-500",
                title: "Parc & Engins", 
                desc: "Suivi du gasoil, maintenance et alertes (Assurance, Visite technique)." 
              },
              { 
                icon: <Shield className="w-6 h-6 text-white" />, 
                color: "bg-green-500",
                title: "Cautions & Marchés", 
                desc: "Suivi des dates d'expiration des cautions bancaires et du délai contractuel." 
              },
              { 
                icon: <FileText className="w-6 h-6 text-white" />, 
                color: "bg-red-500",
                title: "GED Technique", 
                desc: "Centralisez tous vos plans, PV et contrats avec gestion de versions." 
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow border border-slate-100 group">
                <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-6 transform group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Des tarifs transparents</h2>
            <p className="text-lg text-gray-600">Choisissez le plan adapté à la taille de votre entreprise.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Trial */}
            <div className="p-8 rounded-3xl border border-gray-200 hover:border-indigo-200 transition-colors bg-white">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Essai Gratuit</h3>
              <div className="text-4xl font-bold text-slate-900 mb-6">0 DH<span className="text-lg text-gray-500 font-normal">/7j</span></div>
              <p className="text-gray-600 mb-8 text-sm">Pour tester toutes les fonctionnalités sans engagement.</p>
              <button 
                onClick={() => handleSubscribeClick('free')}
                className="w-full py-3 px-4 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-colors"
              >
                Essayer maintenant
              </button>
              <ul className="mt-8 space-y-4 text-sm text-gray-600">
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> Accès complet 7 jours</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> 1 Utilisateur</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> 1 Projet</li>
              </ul>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-3xl border-2 border-indigo-600 bg-slate-900 text-white relative transform lg:-translate-y-4 shadow-2xl">
              <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">POPULAIRE</div>
              <h3 className="text-xl font-bold mb-2">Professionnel</h3>
              <div className="text-4xl font-bold mb-6">499 DH<span className="text-lg text-gray-400 font-normal">/mois</span></div>
              <p className="text-gray-400 mb-8 text-sm">Pour les PME en croissance qui gèrent plusieurs chantiers.</p>
              <button 
                onClick={() => handleSubscribeClick('pro')}
                className="w-full py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-900/50"
              >
                Choisir ce plan
              </button>
              <ul className="mt-8 space-y-4 text-sm text-gray-300">
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-indigo-400 flex-shrink-0" /> Tout l'illimité</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-indigo-400 flex-shrink-0" /> 5 Utilisateurs</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-indigo-400 flex-shrink-0" /> 10 Projets Simultanés</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-indigo-400 flex-shrink-0" /> Module RH & Parc Auto</li>
              </ul>
            </div>

            {/* Enterprise */}
            <div className="p-8 rounded-3xl border border-gray-200 hover:border-indigo-200 transition-colors bg-white">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Entreprise</h3>
              <div className="text-4xl font-bold text-slate-900 mb-6">Sur Devis</div>
              <p className="text-gray-600 mb-8 text-sm">Pour les grandes structures nécessitant du sur-mesure.</p>
              <button 
                onClick={() => handleSubscribeClick('enterprise')}
                className="w-full py-3 px-4 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-colors"
              >
                Contacter l'équipe
              </button>
              <ul className="mt-8 space-y-4 text-sm text-gray-600">
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> Utilisateurs Illimités</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> Projets Illimités</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> API & Intégrations</li>
                <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> Support Dédié 24/7</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <BarChart className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">BTP Manager</span>
            </div>
            <div className="text-sm">
              © 2024 BTP Manager Maroc. Tous droits réservés.
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Mentions Légales</a>
              <a href="#" className="hover:text-white transition-colors">CGV</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>

      {showSubscription && (
        <SubscriptionForm 
          plan={selectedPlan} 
          onSuccess={handleSubscriptionSuccess}
          onClose={() => setShowSubscription(false)} 
        />
      )}
    </div>
  );
}
