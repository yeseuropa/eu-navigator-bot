import React, { useState, useEffect, useRef } from 'react';
import { Send, Menu, Sparkles, BookOpen, Calculator, Layers, Info } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ChatBubble from './components/ChatBubble';
import { gemini } from './services/geminiService';
import { Message, ChatSession } from './types';

const SUGGESTIONS = [
  { text: "¿Cómo defino el impacto en Horizon Europe?", icon: <Sparkles size={14} /> },
  { text: "Estructura de un WP de Diseminación", icon: <Layers size={14} /> },
  { text: "Cálculo de costes de personal (Unit Costs)", icon: <Calculator size={14} /> },
];

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('eu_expert_sessions');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      if (parsed.length > 0) setCurrentSessionId(parsed[0].id);
    } else {
      createNewSession();
    }
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('eu_expert_sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [sessions, isTyping]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'Nueva Consulta Técnica',
      messages: [],
      createdAt: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
  };

  const handleSend = async (textOverride?: string) => {
    const messageText = textOverride || input;
    if (!messageText.trim() || isTyping || !currentSessionId) return;

    setInput('');
    setIsTyping(true);

    const updatedSessions = [...sessions];
    const sessionIndex = updatedSessions.findIndex(s => s.id === currentSessionId);
    
    const userMessage: Message = { role: 'user', content: messageText };
    updatedSessions[sessionIndex].messages.push(userMessage);
    
    if (updatedSessions[sessionIndex].messages.length <= 2) {
      updatedSessions[sessionIndex].title = messageText.slice(0, 35) + (messageText.length > 35 ? '...' : '');
    }

    setSessions([...updatedSessions]);

    try {
      const history = updatedSessions[sessionIndex].messages.slice(0, -1);
      const stream = gemini.streamChat(history, messageText);
      
      let fullResponse = '';
      const modelMessage: Message = { role: 'model', content: '' };
      updatedSessions[sessionIndex].messages.push(modelMessage);
      setSessions([...updatedSessions]);

      for await (const chunk of stream) {
        fullResponse += chunk;
        const msgList = [...updatedSessions[sessionIndex].messages];
        msgList[msgList.length - 1].content = fullResponse;
        updatedSessions[sessionIndex].messages = msgList;
        setSessions([...updatedSessions]);
      }
    } catch (error) {
      updatedSessions[sessionIndex].messages.push({ 
        role: 'model', 
        content: 'Error de conexión. Verifique su API Key o los límites de uso.' 
      });
      setSessions([...updatedSessions]);
    } finally {
      setIsTyping(false);
    }
  };

  const deleteSession = (id: string) => {
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
      setCurrentSessionId(newSessions.length > 0 ? newSessions[0].id : null);
      if (newSessions.length === 0) createNewSession();
    }
  };

  const currentSession = sessions.find(s => s.id === currentSessionId);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar 
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={createNewSession}
        onSelectSession={setCurrentSessionId}
        onDeleteSession={deleteSession}
      />

      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div className="flex flex-col">
              <h2 className="text-sm font-bold text-slate-900 truncate max-w-[200px] md:max-w-md">
                {currentSession?.title}
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  Consultoría Especializada UE
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-blue-50 text-eu-blue px-3 py-1.5 rounded-full border border-blue-100">
               <Info size={12} />
               <span className="text-[10px] font-bold uppercase tracking-tight">Solo Temas UE</span>
            </div>
          </div>
        </header>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 md:px-8 py-8 space-y-2 custom-scrollbar"
        >
          {currentSession?.messages.length === 0 ? (
            <div className="max-w-3xl mx-auto h-full flex flex-col items-center justify-center text-center space-y-10">
              <div className="relative">
                <div className="eu-blue w-24 h-24 rounded-[2rem] flex items-center justify-center shadow-2xl rotate-6 animate-pulse">
                  <BookOpen className="text-white" size={48} />
                </div>
                <div className="absolute -top-2 -right-2 eu-yellow w-8 h-8 rounded-full border-4 border-white flex items-center justify-center shadow-lg">
                  <Sparkles size={14} className="text-blue-900" />
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="text-4xl font-black text-slate-900 tracking-tight">EU Project Navigator</h3>
                <p className="text-slate-500 max-w-lg mx-auto leading-relaxed text-lg">
                  Su asistente inteligente para la <span className="text-eu-blue font-bold">excelencia</span> en propuestas europeas.
                </p>
                <div className="bg-amber-50 border border-amber-100 text-amber-700 text-xs py-2 px-4 rounded-xl inline-block font-medium">
                  Atención: Solo respondo sobre fondos, WPs y presupuestos de la UE.
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-2xl">
                {SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(s.text)}
                    className="flex flex-col items-center gap-3 p-5 bg-white border border-slate-200 rounded-2xl hover:border-eu-blue hover:shadow-xl transition-all text-center group"
                  >
                    <div className="p-3 rounded-2xl bg-slate-50 group-hover:bg-blue-600 group-hover:text-white transition-all text-eu-blue">
                      {s.icon}
                    </div>
                    <span className="text-xs font-bold text-slate-700 leading-tight">{s.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              {currentSession?.messages.map((msg, idx) => (
                <ChatBubble key={idx} message={msg} />
              ))}
              {isTyping && (
                <div className="flex gap-2 items-center text-eu-blue text-xs px-12 py-4">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                  <span className="ml-2 font-black tracking-widest uppercase opacity-60">Analizando normativa AGA...</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-6 md:p-10 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto">
            <div className="relative flex items-center">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Pregunte sobre Horizon Europe, WPs o costes unitarios..."
                className="w-full pl-6 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm focus:border-eu-blue focus:bg-white focus:ring-0 transition-all placeholder:text-slate-400 font-medium shadow-inner"
                disabled={isTyping}
              />
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || isTyping}
                className={`absolute right-3 p-3 rounded-2xl transition-all ${
                  input.trim() && !isTyping 
                    ? 'eu-blue text-white shadow-xl hover:scale-105 active:scale-95' 
                    : 'bg-slate-200 text-slate-400 opacity-50 cursor-not-allowed'
                }`}
              >
                <Send size={20} />
              </button>
            </div>
            <div className="mt-4 flex justify-between items-center px-2">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                Modelo: Gemini 3 Flash Technical
              </span>
              <a href="https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/how-to-participate/reference-documents" target="_blank" className="text-[10px] font-bold text-eu-blue/40 hover:text-eu-blue uppercase tracking-widest transition-colors">
                Documentación Oficial UE
              </a>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00339944; }
      `}</style>
    </div>
  );
};

export default App;