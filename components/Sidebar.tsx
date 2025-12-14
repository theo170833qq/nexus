import React from 'react';
import { LayoutDashboard, MessageSquareText, TrendingUp, PenTool, Grid, LogOut, X, Settings, ChevronRight, Users } from 'lucide-react';
import { AppView } from '../types';
import { logout, getCurrentUser } from '../services/authService';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, setIsOpen }) => {
  const user = getCurrentUser();
  
  const menuItems = [
    { id: AppView.DASHBOARD, label: 'Visão Geral', icon: LayoutDashboard },
    { id: AppView.CONSULTANT, label: 'Consultor AI', icon: MessageSquareText },
    { id: AppView.MARKET_TRENDS, label: 'Radar de Mercado', icon: TrendingUp },
    { id: AppView.MARKETING_STUDIO, label: 'Estúdio Criativo', icon: PenTool },
    { id: AppView.SWOT_ANALYZER, label: 'Estratégia SWOT', icon: Grid },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-md lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-screen w-72 bg-[#0B0F19] text-white transition-all duration-300 ease-out border-r border-slate-800/50 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} shadow-2xl`}>
        <div className="flex h-24 items-center justify-between px-8 border-b border-slate-800/50">
          <div className="flex flex-col">
            {/* LOGO TIPOGRÁFICO SOFISTICADO */}
            <span className="font-serif text-3xl font-bold text-white tracking-tight leading-none">
              Nexus
            </span>
            <div className="flex items-center gap-2 mt-1">
               <span className="h-[1px] w-4 bg-indigo-500"></span>
               <span className="text-[9px] font-medium text-slate-400 uppercase tracking-[0.3em]">Enterprise</span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-col h-[calc(100vh-6rem)] justify-between">
          <nav className="p-4 space-y-2 overflow-y-auto custom-scrollbar pt-6">
            <div className="px-4 mb-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest opacity-80">Menu Principal</div>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onChangeView(item.id);
                    setIsOpen(false);
                  }}
                  className={`relative flex w-full items-center gap-3.5 px-4 py-3.5 rounded-xl transition-all duration-300 group overflow-hidden ${
                    isActive 
                      ? 'bg-white/10 text-white font-medium shadow-lg border border-white/5' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Icon size={20} className={`transition-transform duration-300 ${isActive ? 'scale-105 text-indigo-400' : 'group-hover:text-indigo-400'}`} strokeWidth={isActive ? 2 : 1.5} />
                  <span className="flex-1 text-left tracking-wide font-sans">{item.label}</span>
                  {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full"></div>}
                </button>
              );
            })}

            <div className="px-4 mt-8 mb-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest opacity-80">Administração</div>
             <button
                onClick={() => {
                  onChangeView(AppView.ADMIN_USERS);
                  setIsOpen(false);
                }}
                className={`relative flex w-full items-center gap-3.5 px-4 py-3.5 rounded-xl transition-all duration-300 group overflow-hidden ${
                  currentView === AppView.ADMIN_USERS
                    ? 'bg-white/10 text-white font-medium shadow-lg border border-white/5' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Users size={20} className={`transition-transform duration-300 ${currentView === AppView.ADMIN_USERS ? 'scale-105 text-indigo-400' : 'group-hover:text-indigo-400'}`} strokeWidth={currentView === AppView.ADMIN_USERS ? 2 : 1.5} />
                <span className="flex-1 text-left tracking-wide font-sans">Gestão de Acessos</span>
                {currentView === AppView.ADMIN_USERS && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full"></div>}
            </button>
          </nav>

          <div className="p-6 border-t border-slate-800/50 bg-[#0F1420]">
            <div 
              onClick={() => {
                onChangeView(AppView.PROFILE_SETTINGS);
                setIsOpen(false);
              }}
              className={`flex items-center gap-3.5 mb-5 p-2 rounded-xl transition-colors cursor-pointer group ${currentView === AppView.PROFILE_SETTINGS ? 'bg-white/10 ring-1 ring-white/10' : 'hover:bg-white/5'}`}
            >
              <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
                <img src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} alt="User" className="h-full w-full opacity-90 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold text-white truncate tracking-tight font-serif">{user?.name || 'Admin Usuário'}</p>
                <p className="text-[10px] text-slate-500 truncate font-medium uppercase tracking-wider">Professional</p>
              </div>
              <Settings 
                size={16} 
                className={`transition-colors ${currentView === AppView.PROFILE_SETTINGS ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} 
              />
            </div>
            <button 
              onClick={logout}
              className="flex w-full items-center justify-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all border border-slate-800 hover:border-red-500/20"
            >
              <LogOut size={14} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
