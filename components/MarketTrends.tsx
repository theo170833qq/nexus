import React, { useState } from 'react';
import { Search, Globe, ArrowRight, Loader2, ExternalLink, AlertCircle, Sparkles } from 'lucide-react';
import { searchMarketTrends } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

export const MarketTrends: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ text: string, sources: any[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await searchMarketTrends(query);
      setResult(data);
    } catch (err) {
      setError('Não foi possível realizar a pesquisa no momento. Verifique sua conexão ou tente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto space-y-10 animate-fade-in min-h-screen">
      {!result && !loading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-10">
           <div className="h-24 w-24 bg-emerald-100 rounded-[2rem] flex items-center justify-center text-emerald-600 mb-2 rotate-3 shadow-2xl shadow-emerald-200/50">
              <Globe size={48} strokeWidth={1.5} />
           </div>
           <div className="max-w-2xl">
             <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tighter mb-6">Radar de Mercado</h1>
             <p className="text-xl text-slate-500 font-medium leading-relaxed">
               Descubra tendências ocultas e monitore concorrentes em tempo real usando nossa engine conectada.
             </p>
           </div>
           
           <div className="w-full max-w-2xl relative group">
             <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-3xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
             <form onSubmit={handleSearch} className="relative bg-white p-3 rounded-3xl shadow-xl flex items-center gap-2 border border-slate-100 transform transition-transform group-hover:scale-[1.01]">
               <div className="pl-5 text-slate-400">
                 <Search size={24} />
               </div>
               <input
                 type="text"
                 value={query}
                 onChange={(e) => setQuery(e.target.value)}
                 placeholder="Ex: Mercado de café premium no Brasil em 2024"
                 className="flex-1 py-5 px-3 text-lg outline-none text-slate-800 placeholder:text-slate-300 bg-transparent font-medium"
               />
               <button
                 type="submit"
                 disabled={!query.trim()}
                 className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-200"
               >
                 Pesquisar
               </button>
             </form>
           </div>

           <div className="flex flex-wrap justify-center gap-3 text-sm text-slate-500 font-medium">
             <span className="bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm hover:border-emerald-200 cursor-pointer transition-colors">Startups de Fintech</span>
             <span className="bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm hover:border-emerald-200 cursor-pointer transition-colors">Energia Solar</span>
             <span className="bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm hover:border-emerald-200 cursor-pointer transition-colors">E-commerce de Moda</span>
           </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-6 mb-8 border-b border-slate-200 pb-6">
             <button onClick={() => setResult(null)} className="text-sm font-bold text-slate-500 hover:text-slate-900 uppercase tracking-wider transition-colors">
               &larr; Voltar
             </button>
             <h1 className="text-3xl font-extrabold text-slate-900 truncate flex-1 tracking-tight">Resultados: {query}</h1>
          </div>

          {loading && (
            <div className="bg-white p-16 rounded-[2rem] border border-slate-100 shadow-sm text-center">
              <Loader2 className="animate-spin h-14 w-14 text-emerald-500 mx-auto mb-8" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Coletando inteligência...</h3>
              <p className="text-slate-500 font-medium">Analisando milhares de fontes na web para você.</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl flex items-center gap-4 font-medium">
              <AlertCircle size={24} />
              {error}
            </div>
          )}

          {result && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100">
                  <div className="flex items-center gap-4 mb-8 border-b border-slate-50 pb-6">
                     <div className="h-12 w-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                        <Sparkles size={24} />
                     </div>
                     <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Relatório Executivo</h2>
                  </div>
                  <div className="prose prose-lg prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-bold prose-headings:tracking-tight prose-p:text-slate-600 prose-p:font-medium prose-li:text-slate-600 prose-a:text-emerald-600 prose-strong:text-slate-900">
                    <ReactMarkdown>{result.text}</ReactMarkdown>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1 space-y-6">
                <div className="bg-[#0F1420] text-white p-8 rounded-[2rem] shadow-2xl sticky top-6">
                  <h3 className="font-bold text-xl mb-8 flex items-center gap-3 tracking-tight">
                    <Globe size={20} className="text-emerald-400" /> Fontes Verificadas
                  </h3>
                  {result.sources.length > 0 ? (
                    <ul className="space-y-4">
                      {result.sources.map((source, idx) => (
                        <li key={idx}>
                          <a 
                            href={source.uri} 
                            target="_blank" 
                            rel="noreferrer"
                            className="block bg-white/5 p-5 rounded-2xl border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all group"
                          >
                            <p className="text-sm font-bold text-white/90 line-clamp-2 group-hover:text-emerald-300 transition-colors leading-snug">
                              {source.title}
                            </p>
                            <div className="flex items-center gap-2 mt-3 text-xs text-white/40 font-medium">
                              <ExternalLink size={12} />
                              <span className="truncate max-w-[200px] tracking-wide">{new URL(source.uri).hostname}</span>
                            </div>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-white/40 text-sm font-medium">Nenhuma fonte específica retornada.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};