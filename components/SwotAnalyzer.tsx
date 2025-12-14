import React, { useState } from 'react';
import { Grid, ShieldAlert, Swords, Target, TrendingUp, Loader2 } from 'lucide-react';
import { generateSwotAnalysis } from '../services/geminiService';
import { SwotData } from '../types';

export const SwotAnalyzer: React.FC = () => {
  const [businessInput, setBusinessInput] = useState('');
  const [swotData, setSwotData] = useState<SwotData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!businessInput.trim()) return;
    setLoading(true);
    setSwotData(null);
    try {
      const data = await generateSwotAnalysis(businessInput);
      setSwotData(data);
    } catch (e) {
      console.error(e);
      alert('Erro ao gerar análise.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto animate-fade-in min-h-screen">
      <div className="mb-10 text-center lg:text-left">
        <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tighter mb-4">Análise SWOT Inteligente</h1>
        <p className="text-xl text-slate-500 font-medium">Mapeie Forças, Fraquezas, Oportunidades e Ameaças com IA.</p>
      </div>

      {!swotData && (
        <div className="bg-white rounded-[2rem] p-12 border border-slate-200 shadow-sm max-w-3xl mx-auto text-center mt-12">
          <div className="h-20 w-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-indigo-600">
             <Grid size={40} strokeWidth={1.5} />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 mb-3 tracking-tight">Comece sua análise estratégica</h3>
          <p className="text-slate-500 mb-8 font-medium max-w-lg mx-auto leading-relaxed">Descreva seu negócio (ramo, tamanho, diferenciais) e deixe nossa IA estruturar sua matriz de decisão.</p>
          <textarea
            className="w-full border border-slate-200 rounded-2xl p-6 mb-6 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 min-h-[160px] text-lg font-medium placeholder:text-slate-400"
            placeholder="Ex: Uma cafeteria gourmet no centro de São Paulo focada em grãos especiais e ambiente de coworking..."
            value={businessInput}
            onChange={(e) => setBusinessInput(e.target.value)}
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !businessInput.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-bold w-full disabled:opacity-50 flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-200"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Gerar Matriz SWOT'}
          </button>
        </div>
      )}

      {loading && !swotData && (
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 opacity-50 pointer-events-none">
           {[...Array(4)].map((_, i) => (
             <div key={i} className="h-72 bg-slate-100 rounded-3xl animate-pulse"></div>
           ))}
        </div>
      )}

      {swotData && (
        <div className="space-y-10">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Strengths */}
             <div className="bg-emerald-50/50 border border-emerald-100 p-8 rounded-3xl hover:shadow-lg transition-shadow">
               <div className="flex items-center gap-4 mb-6 text-emerald-800">
                 <div className="p-3 bg-emerald-100 rounded-xl">
                    <Swords className="h-6 w-6" strokeWidth={2.5} />
                 </div>
                 <h3 className="text-xl font-extrabold tracking-tight">Forças (Strengths)</h3>
               </div>
               <ul className="space-y-4">
                 {swotData.strengths?.map((item, idx) => (
                   <li key={idx} className="flex items-start gap-3 text-emerald-900 font-medium">
                     <span className="mt-2 h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" />
                     {item}
                   </li>
                 ))}
               </ul>
             </div>

             {/* Weaknesses */}
             <div className="bg-orange-50/50 border border-orange-100 p-8 rounded-3xl hover:shadow-lg transition-shadow">
               <div className="flex items-center gap-4 mb-6 text-orange-800">
                 <div className="p-3 bg-orange-100 rounded-xl">
                    <ShieldAlert className="h-6 w-6" strokeWidth={2.5} />
                 </div>
                 <h3 className="text-xl font-extrabold tracking-tight">Fraquezas (Weaknesses)</h3>
               </div>
               <ul className="space-y-4">
                 {swotData.weaknesses?.map((item, idx) => (
                   <li key={idx} className="flex items-start gap-3 text-orange-900 font-medium">
                     <span className="mt-2 h-2 w-2 rounded-full bg-orange-500 flex-shrink-0" />
                     {item}
                   </li>
                 ))}
               </ul>
             </div>

             {/* Opportunities */}
             <div className="bg-blue-50/50 border border-blue-100 p-8 rounded-3xl hover:shadow-lg transition-shadow">
               <div className="flex items-center gap-4 mb-6 text-blue-800">
                 <div className="p-3 bg-blue-100 rounded-xl">
                   <TrendingUp className="h-6 w-6" strokeWidth={2.5} />
                 </div>
                 <h3 className="text-xl font-extrabold tracking-tight">Oportunidades (Opportunities)</h3>
               </div>
               <ul className="space-y-4">
                 {swotData.opportunities?.map((item, idx) => (
                   <li key={idx} className="flex items-start gap-3 text-blue-900 font-medium">
                     <span className="mt-2 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                     {item}
                   </li>
                 ))}
               </ul>
             </div>

             {/* Threats */}
             <div className="bg-red-50/50 border border-red-100 p-8 rounded-3xl hover:shadow-lg transition-shadow">
               <div className="flex items-center gap-4 mb-6 text-red-800">
                 <div className="p-3 bg-red-100 rounded-xl">
                   <Target className="h-6 w-6" strokeWidth={2.5} />
                 </div>
                 <h3 className="text-xl font-extrabold tracking-tight">Ameaças (Threats)</h3>
               </div>
               <ul className="space-y-4">
                 {swotData.threats?.map((item, idx) => (
                   <li key={idx} className="flex items-start gap-3 text-red-900 font-medium">
                     <span className="mt-2 h-2 w-2 rounded-full bg-red-500 flex-shrink-0" />
                     {item}
                   </li>
                 ))}
               </ul>
             </div>
           </div>

           <div className="bg-[#1e293b] text-white p-10 rounded-[2rem] shadow-2xl relative overflow-hidden group">
             <div className="relative z-10">
               <h3 className="text-2xl font-extrabold mb-4 tracking-tight">Conclusão Estratégica</h3>
               <p className="leading-loose text-slate-300 font-medium text-lg">{swotData.analysis}</p>
               <button 
                  onClick={() => setSwotData(null)}
                  className="mt-8 bg-white text-slate-900 px-8 py-3 rounded-xl font-bold hover:bg-slate-100 transition-colors"
                >
                  Nova Análise
                </button>
             </div>
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all pointer-events-none"></div>
           </div>
        </div>
      )}
    </div>
  );
};