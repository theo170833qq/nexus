import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ChatConsultant } from './components/ChatConsultant';
import { MarketTrends } from './components/MarketTrends';
import { MarketingStudio } from './components/MarketingStudio';
import { SwotAnalyzer } from './components/SwotAnalyzer';
import { ProfileSettings } from './components/ProfileSettings';
import { AdminUsers } from './components/AdminUsers';
import { Login } from './components/Login';
import { AppView } from './types';
import { isAuthenticated } from './services/authService';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    // Verifica se o usuário já tem um token válido ao carregar a página
    const checkAuth = () => {
      const logged = isAuthenticated();
      setIsLoggedIn(logged);
      setLoadingAuth(false);
    };
    checkAuth();
  }, []);

  if (loadingAuth) {
    return <div className="h-screen w-screen flex items-center justify-center bg-[#0B0F19] text-white">Carregando...</div>;
  }

  // Se não estiver logado, mostra a tela de Login
  if (!isLoggedIn) {
    return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard onChangeView={setCurrentView} />;
      case AppView.CONSULTANT:
        return <ChatConsultant />;
      case AppView.MARKET_TRENDS:
        return <MarketTrends />;
      case AppView.MARKETING_STUDIO:
        return <MarketingStudio />;
      case AppView.SWOT_ANALYZER:
        return <SwotAnalyzer />;
      case AppView.PROFILE_SETTINGS:
        return <ProfileSettings />;
      case AppView.ADMIN_USERS:
        return <AdminUsers />;
      default:
        return <Dashboard onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen transition-all duration-300">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
             <button onClick={() => setIsSidebarOpen(true)} className="text-slate-600 hover:text-slate-900 p-1">
               <Menu size={24} />
             </button>
             <div className="flex flex-col">
                <span className="font-serif font-bold text-xl text-slate-900 tracking-tight leading-none">Nexus</span>
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;
