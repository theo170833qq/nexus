import React, { useState, useEffect } from 'react';
import { login, register } from '../services/authService';
import { Loader2, ArrowRight, Lock, Mail, AlertCircle, CheckCircle2, XCircle, User as UserIcon, Building2, Eye, EyeOff, Database, ShieldCheck, MailCheck, RefreshCw, WifiOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Status detalhado do banco de dados
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error' | 'missing_tables'>('checking');
  const [dbErrorDetail, setDbErrorDetail] = useState('');

  const checkConnection = async () => {
    setDbStatus('checking');
    setDbErrorDetail('');
    try {
      // Tenta uma query leve para verificar conectividade
      const { data, error } = await supabase.from('profiles').select('id').limit(1);
      
      if (error) {
        console.error('Supabase Health Check Error:', error);
        // Código 42P01 indica que a tabela não existe (banco conectado, mas sem schema)
        if (error.code === '42P01') {
          setDbStatus('missing_tables');
          setDbErrorDetail('Tabelas não encontradas');
        } 
        // Erros de conexão ou autenticação da API Key
        else {
          setDbStatus('error');
          setDbErrorDetail(error.message || 'Erro desconhecido');
        }
      } else {
        setDbStatus('connected');
      }
    } catch (err: any) {
      console.error('Network/Client Error:', err);
      setDbStatus('error');
      setDbErrorDetail(err.message || 'Falha de rede');
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    if (dbStatus === 'missing_tables') {
      setError('ERRO DE SISTEMA: Tabelas ausentes no Supabase. Execute o script SQL.');
      setLoading(false);
      return;
    }

    if (dbStatus === 'error') {
      // Tenta reconectar antes de desistir
      await checkConnection();
      if (dbStatus === 'error') {
         setError(`ERRO DE CONEXÃO: ${dbErrorDetail}. Verifique sua internet ou a configuração da API Key.`);
         setLoading(false);
         return;
      }
    }

    try {
      if (isLoginView) {
        await login(email, password);
        onLoginSuccess();
      } else {
        const result = await register(name, email, password);
        
        if (result === null) {
          setSuccessMessage(`Cadastro iniciado. Verifique o email ${email} para confirmar.`);
          setIsLoginView(true);
          setPassword('');
        } else {
          onLoginSuccess();
        }
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message || 'Falha na autenticação.';
      
      if (msg.includes('Invalid login credentials')) msg = 'Credenciais inválidas.';
      if (msg.includes('User already registered')) msg = 'Empresa já cadastrada.';
      if (msg.includes('Email not confirmed')) msg = 'Email não confirmado. Verifique sua caixa de entrada.';
      
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] font-sans overflow-hidden">
      
      {/* LADO ESQUERDO - APRESENTAÇÃO CORPORATIVA */}
      <div className="hidden lg:flex w-[55%] relative bg-[#0B0F19] text-white flex-col justify-between p-16 overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-indigo-600/20 to-blue-900/20 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[80px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3">
             <div className="h-12 w-12 bg-white text-[#0B0F19] rounded-xl flex items-center justify-center shadow-2xl">
                <Building2 size={24} strokeWidth={2} />
             </div>
             <div>
               <span className="text-2xl font-serif font-bold tracking-tight block leading-none">Nexus</span>
               <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Enterprise Solutions</span>
             </div>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
            Gestão estratégica unificada.
          </h1>
          <p className="text-slate-400 text-lg font-light leading-relaxed">
            Plataforma segura para análise de dados, inteligência de mercado e automação de processos corporativos.
          </p>
          <div className="flex gap-4 pt-4">
             <div className="flex -space-x-3">
               {[1,2,3].map(i => (
                 <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0B0F19] bg-slate-700 flex items-center justify-center text-xs font-bold">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i*13}`} alt="" className="w-full h-full rounded-full" />
                 </div>
               ))}
             </div>
             <div className="flex flex-col justify-center">
               <span className="text-sm font-bold text-white">+2.000 Empresas</span>
               <span className="text-xs text-slate-500">Confiam na Nexus</span>
             </div>
          </div>
        </div>

        <div className="relative z-10 flex justify-between items-end border-t border-white/10 pt-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Status do Servidor</p>
              <button 
                onClick={checkConnection} 
                className={`text-slate-500 hover:text-white transition-colors ${dbStatus === 'checking' ? 'animate-spin' : ''}`}
                title="Verificar conexão novamente"
              >
                <RefreshCw size={12} />
              </button>
            </div>
            
            <div className={`flex items-center gap-2 ${
                dbStatus === 'connected' ? 'text-emerald-400' : 
                dbStatus === 'checking' ? 'text-blue-400' : 'text-red-400'
              }`}>
               
               {dbStatus === 'checking' && <Loader2 size={14} className="animate-spin" />}
               {dbStatus === 'connected' && <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>}
               {dbStatus === 'error' && <WifiOff size={14} />}
               {dbStatus === 'missing_tables' && <Database size={14} />}

               <span className="text-sm font-medium">
                 {dbStatus === 'connected' ? 'Operacional' : 
                  dbStatus === 'checking' ? 'Conectando...' : 
                  dbStatus === 'missing_tables' ? 'Banco Incompleto' : 'Erro de Conexão'}
               </span>
            </div>
            {dbErrorDetail && (
              <p className="text-[10px] text-red-400 mt-1 max-w-[200px] leading-tight opacity-80">{dbErrorDetail}</p>
            )}
          </div>
          <p className="text-xs text-slate-600 font-mono">v2.4.0-ent</p>
        </div>
      </div>

      {/* LADO DIREITO - FORMULÁRIO */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-16 relative">
        <div className="w-full max-w-[440px] space-y-8">
          
          <div className="text-center lg:text-left space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isLoginView ? 'Acesso Corporativo' : 'Nova Conta Empresarial'}
            </h2>
            <p className="text-slate-500 font-medium">
              {isLoginView 
                ? 'Insira suas credenciais para acessar o painel.' 
                : 'Cadastre sua organização para começar.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {!isLoginView && (
              <div className="space-y-2 animate-fade-in">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1">
                  Nome do Responsável
                </label>
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={!isLoginView}
                    className="w-full bg-white border border-slate-200 rounded-xl py-4 pl-12 pr-4 text-slate-900 font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-slate-400 shadow-sm"
                    placeholder="Nome Completo"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1">
                Email Corporativo
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 rounded-xl py-4 pl-12 pr-4 text-slate-900 font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-slate-400 shadow-sm"
                  placeholder="nome@empresa.com"
                />
              </div>
            </div>

            <div className="space-y-2">
               <div className="flex justify-between items-center">
                 <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1">
                   Senha de Acesso
                 </label>
                 {isLoginView && (
                   <a href="#" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">Esqueceu?</a>
                 )}
               </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 rounded-xl py-4 pl-12 pr-12 text-slate-900 font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-slate-400 shadow-sm"
                  placeholder="••••••••••••"
                  minLength={6}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none p-1 rounded-md hover:bg-slate-100 transition-colors"
                  title={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-medium flex items-center gap-3 animate-fade-in">
                <AlertCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            {successMessage && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-xl text-sm font-medium flex items-center gap-3 animate-fade-in">
                <MailCheck size={18} className="shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B0F19] hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-xl hover:shadow-2xl transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base"
            >
              {loading ? (
                 <Loader2 className="animate-spin" /> 
              ) : (
                 <>{isLoginView ? 'Entrar no Sistema' : 'Criar Conta'} <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <div className="relative text-center">
             <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
             <span className="relative bg-[#F8FAFC] px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Opções de Acesso</span>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => { setIsLoginView(!isLoginView); setError(''); setSuccessMessage(''); }}
              className="text-indigo-600 hover:text-indigo-800 font-bold text-sm transition-colors"
            >
              {isLoginView ? 'Não possui credenciais? Cadastrar empresa' : 'Já possui acesso? Fazer Login'}
            </button>
          </div>
          
          {/* Mobile Footer */}
          <div className="lg:hidden mt-8 flex flex-col items-center gap-2">
             <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
               dbStatus === 'connected' ? 'text-emerald-600' : 'text-red-600'
             }`}>
                {dbStatus === 'connected' ? <CheckCircle2 size={12} /> : <WifiOff size={12} />}
                {dbStatus === 'connected' ? 'Sistema Online' : 'Offline'}
             </div>
             {dbErrorDetail && dbStatus !== 'connected' && (
                <p className="text-[10px] text-red-500 max-w-[200px] text-center">{dbErrorDetail}</p>
             )}
             <p className="text-[10px] text-slate-400">&copy; Nexus Enterprise</p>
          </div>

        </div>
      </div>
    </div>
  );
};