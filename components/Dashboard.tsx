import React, { useState, useEffect } from 'react';
import { AppView, DashboardData } from '../types';
import { fetchDashboardData } from '../services/dashboardService';
import { ArrowUpRight, TrendingUp, Users, DollarSign, Activity, MoreHorizontal, ArrowDownRight, Calendar, Download, CheckCircle2, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  onChangeView: (view: AppView) => void;
}

const iconMap = {
  DollarSign: DollarSign,
  Users: Users,
  Activity: Activity,
  TrendingUp: TrendingUp
};

export const Dashboard: React.FC<DashboardProps> = ({ onChangeView }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    // Busca os dados ao carregar a página
    const loadData = async () => {
      try {
        const dashboardData = await fetchDashboardData();
        setData(dashboardData);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setIsLoadingData(false);
      }
    };

    loadData();
  }, []);

  const handleExport = () => {
    if (!data) return;
    setIsExporting(true);

    setTimeout(() => {
      try {
        const kpiRows = [
          ['KPI', 'Valor', 'Variacao'],
          ...data.kpis.map(k => [k.label, k.value, k.change])
        ];

        const chartHeader = ['Data', 'Receita', 'Custo'];
        const chartRows = data.chartData.map(c => [c.name, c.receita.toString(), c.custo.toString()]);

        const transHeader = ['Cliente', 'Servico', 'Data', 'Status', 'Valor'];
        const transRows = data.transactions.map(t => [t.client, t.service, t.date, t.status, t.amount]);

        const csvContent = [
          'RELATORIO EXECUTIVO - NEXUS AI',
          'Gerado em: ' + new Date().toLocaleString('pt-BR'),
          '',
          '--- INDICADORES CHAVE (KPIs) ---',
          kpiRows.map(e => e.join(';')).join('\n'),
          '',
          '--- HISTORICO FINANCEIRO ---',
          [chartHeader, ...chartRows].map(e => e.join(';')).join('\n'),
          '',
          '--- ULTIMAS TRANSACOES ---',
          [transHeader, ...transRows].map(e => e.join(';')).join('\n')
        ].join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'Relatorio_Nexus_Fev2024.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (error) {
        console.error("Erro ao exportar", error);
      } finally {
        setIsExporting(false);
      }
    }, 800);
  };

  if (isLoadingData) {
    return (
      <div className="p-6 lg:p-12 space-y-10 animate-fade-in bg-slate-50/50 min-h-screen">
        {/* Skeleton Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 pb-8">
           <div className="space-y-3">
             <div className="h-10 w-64 bg-slate-200 rounded-xl animate-pulse"></div>
             <div className="h-5 w-96 bg-slate-200 rounded-lg animate-pulse"></div>
           </div>
           <div className="h-12 w-48 bg-slate-200 rounded-xl animate-pulse"></div>
        </div>
        {/* Skeleton KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           {[...Array(4)].map((_, i) => (
             <div key={i} className="bg-white h-40 rounded-2xl shadow-sm border border-slate-100 p-6 animate-pulse flex flex-col justify-between">
                <div className="flex justify-between">
                   <div className="h-12 w-12 bg-slate-100 rounded-2xl"></div>
                   <div className="h-6 w-16 bg-slate-100 rounded-full"></div>
                </div>
                <div>
                   <div className="h-4 w-24 bg-slate-100 rounded-lg mb-2"></div>
                   <div className="h-8 w-32 bg-slate-200 rounded-xl"></div>
                </div>
             </div>
           ))}
        </div>
        {/* Skeleton Chart */}
        <div className="h-[400px] bg-white rounded-3xl border border-slate-100 animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-12 space-y-10 animate-fade-in bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 pb-8">
        <div>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tighter mb-2">Visão Geral</h1>
          <p className="text-slate-500 font-medium">Bem-vindo de volta. Aqui está o panorama do seu negócio hoje.</p>
        </div>
        <div className="flex items-center gap-3">
           <span className="text-sm font-semibold text-slate-600 bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
             <Calendar size={16} className="text-slate-400" /> {data?.currentMonth}
           </span>
           <button 
             onClick={handleExport}
             disabled={isExporting}
             className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-semibold shadow-xl shadow-slate-200/50 transition-all text-sm tracking-wide flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait active:scale-95"
           >
             {isExporting ? (
               <>
                <Loader2 size={18} className="animate-spin" /> Exportando...
               </>
             ) : (
               <>
                <Download size={18} /> Exportar Relatório
               </>
             )}
           </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data?.kpis.map((stat, idx) => {
          const Icon = iconMap[stat.iconType];
          return (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group">
              <div className="flex justify-between items-start mb-5">
                <div className={`p-3.5 rounded-2xl ${stat.bg} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} strokeWidth={2.5} />
                </div>
                <span className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full ${stat.isPositive ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}>
                  {stat.isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {stat.change}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-400 mb-1 tracking-wide">{stat.label}</p>
                <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">{stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Fluxo de Caixa</h3>
            <div className="flex gap-4">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Receita
              </span>
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span> Custo
              </span>
            </div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.chartData}>
                <defs>
                  <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCusto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#cbd5e1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px 20px' }}
                  itemStyle={{ fontWeight: 600, fontSize: '14px' }}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="receita" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorReceita)" />
                <Area type="monotone" dataKey="custo" stroke="#cbd5e1" strokeWidth={3} fillOpacity={1} fill="url(#colorCusto)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions / AI Tools */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <div 
             onClick={() => onChangeView(AppView.CONSULTANT)}
             className="relative overflow-hidden bg-gradient-to-br from-[#1e293b] to-[#0f172a] rounded-3xl p-8 text-white cursor-pointer group shadow-2xl shadow-slate-200 transition-all hover:-translate-y-1"
           >
              <div className="relative z-10">
                <div className="h-12 w-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                  <Activity className="text-white" strokeWidth={2.5} />
                </div>
                <h3 className="text-2xl font-bold mb-3 tracking-tight">Consultor IA</h3>
                <p className="text-slate-300 text-sm mb-6 leading-relaxed font-medium">Obtenha insights estratégicos complexos instantaneamente.</p>
                <button className="bg-white text-slate-900 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors">Iniciar Chat</button>
              </div>
              <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all"></div>
           </div>

           <div 
             onClick={() => onChangeView(AppView.MARKETING_STUDIO)}
             className="flex-1 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm cursor-pointer hover:border-blue-200 transition-all group"
           >
              <div className="flex items-center justify-between mb-5">
                 <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                    <TrendingUp size={24} strokeWidth={2.5} />
                 </div>
                 <ArrowUpRight className="text-slate-300 group-hover:text-blue-500 transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Gerar Campanha</h3>
              <p className="text-sm text-slate-500 mt-2 font-medium">Crie conteúdo viral para redes sociais.</p>
           </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">Transações Recentes</h3>
          <button className="text-slate-400 hover:text-slate-600 transition-colors">
            <MoreHorizontal size={24} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-8 py-5">Cliente / Serviço</th>
                <th className="px-8 py-5">Data</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-8 py-5">
                    <p className="font-bold text-slate-900">{t.client}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{t.service}</p>
                  </td>
                  <td className="px-8 py-5 font-medium">{t.date}</td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wide ${
                      t.status === 'Confirmado' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                      t.status === 'Pendente' ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                      'bg-blue-50 text-blue-700 border border-blue-100'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right font-bold text-slate-900">{t.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};