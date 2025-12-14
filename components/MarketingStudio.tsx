import React, { useState } from 'react';
import { PenTool, Instagram, Linkedin, Mail, Twitter, Copy, Check, Wand2 } from 'lucide-react';
import { generateMarketingContent } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const PLATFORMS = [
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-200' },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  { id: 'email', name: 'E-mail Mkt', icon: Mail, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-200' },
  { id: 'twitter', name: 'X / Twitter', icon: Twitter, color: 'text-slate-800', bg: 'bg-slate-100', border: 'border-slate-300' },
];

export const MarketingStudio: React.FC = () => {
  const [selectedPlatform, setSelectedPlatform] = useState(PLATFORMS[0]);
  const [topic, setTopic] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setCopied(false);
    try {
      const content = await generateMarketingContent(topic, selectedPlatform.name);
      setGeneratedContent(content || "");
    } catch (e) {
      setGeneratedContent("Erro ao gerar conteúdo. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto space-y-10 animate-fade-in h-[calc(100vh-2rem)] flex flex-col">
      <div className="flex-none border-b border-slate-200 pb-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tighter mb-2">Estúdio Criativo</h1>
        <p className="text-slate-500 font-medium text-lg">Gere copy persuasiva para múltiplos canais em segundos.</p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-10 min-h-0">
        {/* Left: Configuration */}
        <div className="flex flex-col gap-6 overflow-y-auto pr-4 custom-scrollbar">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <label className="block text-sm font-extrabold text-slate-900 mb-5 uppercase tracking-wider">1. Escolha o Canal</label>
            <div className="grid grid-cols-2 gap-4">
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p)}
                  className={`flex items-center gap-4 p-5 rounded-2xl border transition-all text-left group ${
                    selectedPlatform.id === p.id 
                      ? `${p.bg} ${p.border} ring-1 ring-offset-2 ring-offset-white ring-${p.color.split('-')[1]}-400 shadow-md` 
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl bg-white shadow-sm ${p.color} transition-transform group-hover:scale-110`}>
                    <p.icon size={22} strokeWidth={2.5} />
                  </div>
                  <span className={`font-bold ${selectedPlatform.id === p.id ? 'text-slate-900' : 'text-slate-600'}`}>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex-1 flex flex-col">
            <label className="block text-sm font-extrabold text-slate-900 mb-3 uppercase tracking-wider">2. Briefing do Conteúdo</label>
            <textarea
              className="w-full flex-1 p-5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition-all placeholder:text-slate-400 font-medium leading-relaxed"
              placeholder="Descreva o produto, o público-alvo e o tom de voz desejado..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            ></textarea>
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleGenerate}
                disabled={loading || !topic.trim()}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:shadow-none flex items-center gap-3"
              >
                {loading ? (
                  <>Gerando...</>
                ) : (
                  <>
                    <Wand2 size={20} /> Gerar Magic Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="bg-[#0F1420] rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[500px] lg:h-full border border-slate-800">
           <div className="bg-[#1a2130] px-8 py-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                 <div className="flex gap-2">
                   <div className="w-3 h-3 rounded-full bg-red-500/80" />
                   <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                   <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                 </div>
                 <span className="ml-4 text-xs font-mono text-slate-500 font-bold">AI_Output.markdown</span>
              </div>
              {generatedContent && (
                <button 
                  onClick={handleCopy}
                  className="text-xs font-bold flex items-center gap-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl transition-colors border border-slate-700 uppercase tracking-wide"
                >
                  {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              )}
           </div>
           <div className="flex-1 bg-[#0F1420] p-10 overflow-y-auto custom-scrollbar">
             {generatedContent ? (
               <div className="prose prose-invert max-w-none prose-headings:text-slate-200 prose-p:text-slate-400 prose-strong:text-white prose-p:leading-loose">
                 <ReactMarkdown>{generatedContent}</ReactMarkdown>
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-700 select-none">
                 <PenTool size={80} className="mb-8 opacity-10" />
                 <p className="font-bold text-lg">O conteúdo gerado aparecerá aqui</p>
                 <p className="text-sm font-medium opacity-50 mt-2">Aguardando briefing...</p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};