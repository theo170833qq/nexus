import React, { useState, useEffect } from 'react';
import { User, Mail, Building, Bell, Shield, Key, Camera, Loader2, CheckCircle2, Save, AlertCircle } from 'lucide-react';
import { getCurrentUser } from '../services/authService';
import { updateUserProfile } from '../services/userService';
import { supabase } from '../lib/supabase';

export const ProfileSettings: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState('');
  
  // Estado inicial
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    company: '',
    role: '',
    bio: '',
    avatar: ''
  });

  // Carregar dados reais do Supabase ao abrir a tela
  useEffect(() => {
    const loadProfile = async () => {
      const user = getCurrentUser();
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (data) {
          setFormData({
            id: user.id,
            name: data.name || '',
            email: data.email || user.email,
            company: data.company || '',
            role: data.role || '',
            bio: data.bio || '', // Assumindo que talvez não exista coluna bio ainda, mas ok
            avatar: data.avatar || user.avatar || ''
          });
        }
      } catch (err) {
        console.error("Erro ao carregar perfil", err);
      }
    };
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      await updateUserProfile(formData.id, {
        name: formData.name,
        company: formData.company,
        role: formData.role
      });
      
      setIsSaved(true);
      
      // Força refresh da página após 1s para atualizar Sidebar e Header
      setTimeout(() => {
        setIsSaved(false);
        window.location.reload(); 
      }, 1000);
      
    } catch (err: any) {
      setError('Erro ao salvar alterações.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto space-y-10 animate-fade-in min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 pb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tighter mb-2">Configurações de Perfil</h1>
          <p className="text-slate-500 font-medium">Gerencie suas informações pessoais conectadas ao Supabase.</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={handleSave}
             disabled={isLoading}
             className={`px-8 py-3 rounded-xl font-bold shadow-xl transition-all text-sm tracking-wide flex items-center gap-2 active:scale-95 ${
               isSaved 
                ? 'bg-emerald-500 text-white shadow-emerald-200' 
                : 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200/50'
             }`}
           >
             {isLoading ? (
               <> <Loader2 size={18} className="animate-spin" /> Salvando... </>
             ) : isSaved ? (
               <> <CheckCircle2 size={18} /> Salvo! </>
             ) : (
               <> <Save size={18} /> Salvar Alterações </>
             )}
           </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2 border border-red-100">
           <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Avatar & Basic Info Card */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
             <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-10">
                <div className="relative group">
                  <div className="h-32 w-32 rounded-3xl bg-slate-100 overflow-hidden border-4 border-white shadow-xl">
                    <img 
                      src={formData.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=User"} 
                      alt="Profile" 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  <button className="absolute bottom-[-10px] right-[-10px] bg-indigo-600 text-white p-3 rounded-xl shadow-lg hover:bg-indigo-700 transition-colors group-hover:scale-110 duration-200" title="Alterar Avatar (Em breve)">
                    <Camera size={20} />
                  </button>
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">{formData.name || 'Usuário'}</h3>
                  <p className="text-slate-500 font-medium mb-4">{formData.role || 'Sem cargo'}</p>
                  <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg uppercase tracking-wider">Conta Ativa</span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg uppercase tracking-wider">Database Conectado</span>
                  </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-900 uppercase tracking-wider ml-1">Nome Completo</label>
                 <div className="relative group">
                   <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                   <input 
                     type="text" 
                     name="name"
                     value={formData.name} 
                     onChange={handleChange}
                     className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                   />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-900 uppercase tracking-wider ml-1">Email (Não editável)</label>
                 <div className="relative group">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                   <input 
                     type="email" 
                     name="email"
                     value={formData.email} 
                     disabled
                     className="w-full bg-slate-100 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-medium text-slate-500 outline-none cursor-not-allowed"
                   />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-900 uppercase tracking-wider ml-1">Empresa</label>
                 <div className="relative group">
                   <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                   <input 
                     type="text" 
                     name="company"
                     value={formData.company} 
                     onChange={handleChange}
                     className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                   />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-900 uppercase tracking-wider ml-1">Cargo</label>
                 <div className="relative group">
                   <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                   <input 
                     type="text" 
                     name="role"
                     value={formData.role} 
                     onChange={handleChange}
                     className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                   />
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Right Column - Preferences */}
        <div className="space-y-8">
          
          {/* Notifications */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                <Bell size={20} strokeWidth={2.5} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Preferências</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                <div>
                  <p className="font-bold text-slate-800 text-sm">Alertas de IA</p>
                  <p className="text-xs text-slate-400 font-medium">Insights automáticos</p>
                </div>
                <div className="relative w-11 h-6 bg-emerald-500 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all cursor-pointer"></div>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <Key size={20} strokeWidth={2.5} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Segurança</h3>
            </div>
            
            <button disabled className="w-full py-4 border-2 border-slate-100 rounded-xl text-slate-400 font-bold bg-slate-50 transition-all text-sm mb-3 cursor-not-allowed">
              Alterar Senha (Gerido pelo Supabase)
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};