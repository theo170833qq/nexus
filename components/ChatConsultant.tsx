import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendChatMessage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

export const ChatConsultant: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '**Olá, empreendedor.** \n\nSou o Nexus, sua inteligência estratégica. Posso ajudar com:\n\n* Análise financeira avançada\n* Estratégias de go-to-market\n* Otimização de processos operacionais\n\nQual é o desafio de hoje?',
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await sendChatMessage(history, userMsg.text);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "Desculpe, não consegui processar sua solicitação.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Ocorreu um erro ao comunicar com a IA. Por favor, tente novamente.",
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white font-sans">
      {/* Header */}
      <div className="h-24 border-b border-slate-100 flex items-center px-8 justify-between bg-white/90 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-5">
          <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Consultor Estratégico</h2>
            <p className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 uppercase tracking-wider mt-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Online Agora
            </p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([messages[0]])}
          className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
          title="Reiniciar conversa"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 lg:px-20 py-10 space-y-8 bg-slate-50/50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-5 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-fade-in`}>
            {msg.role === 'model' && (
               <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex-shrink-0 flex items-center justify-center shadow-md">
                 <Bot size={20} />
               </div>
            )}
            
            <div className={`max-w-[85%] lg:max-w-[65%] rounded-3xl px-8 py-6 text-[15px] leading-7 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-[#0F1420] text-white rounded-tr-none shadow-xl' 
                : msg.isError 
                  ? 'bg-red-50 text-red-800 border border-red-100 rounded-tl-none'
                  : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
            }`}>
              {msg.role === 'model' ? (
                <ReactMarkdown 
                  className="prose prose-sm max-w-none prose-slate prose-headings:font-bold prose-headings:text-slate-900 prose-p:text-slate-600 prose-li:text-slate-600 prose-strong:text-indigo-700 prose-a:text-blue-600"
                >
                  {msg.text}
                </ReactMarkdown>
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 animate-pulse">
             <div className="h-10 w-10 rounded-2xl bg-slate-200 flex-shrink-0" />
             <div className="bg-white border border-slate-100 rounded-3xl rounded-tl-none px-8 py-6 shadow-sm flex items-center gap-3">
                <Loader2 className="animate-spin text-indigo-500" size={18} />
                <span className="text-sm text-slate-500 font-bold">Analisando dados...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 lg:p-8 bg-white border-t border-slate-100">
        <div className="max-w-4xl mx-auto relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-500 rounded-2xl opacity-0 group-focus-within:opacity-100 -m-[2px] transition-opacity duration-300 pointer-events-none" />
          <div className="relative bg-white rounded-2xl flex items-end p-2 border border-slate-200 group-focus-within:border-transparent transition-all shadow-sm group-focus-within:shadow-lg">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Digite sua dúvida estratégica..."
              className="w-full resize-none bg-transparent pl-4 py-4 focus:outline-none text-slate-700 placeholder:text-slate-400 font-medium max-h-32 min-h-[60px]"
              rows={1}
              style={{ minHeight: '60px' }}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="mb-1.5 mr-1.5 p-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-4 font-bold tracking-widest uppercase opacity-60">
            Nexus AI Enterprise • Powered by Google Gemini
          </p>
        </div>
      </div>
    </div>
  );
};