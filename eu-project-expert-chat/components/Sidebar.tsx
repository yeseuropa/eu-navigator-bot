
import React from 'react';
import { PlusCircle, MessageSquare, Trash2, Layout } from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions, 
  currentSessionId, 
  onNewChat, 
  onSelectSession, 
  onDeleteSession 
}) => {
  return (
    <aside className="w-80 eu-blue h-screen text-white flex flex-col hidden md:flex shrink-0">
      <div className="p-6 border-b border-blue-800/50">
        <div className="flex items-center gap-3 mb-8">
          <div className="eu-yellow p-2 rounded-lg">
            <Layout className="text-blue-900" size={24} />
          </div>
          <h1 className="font-bold text-lg tracking-tight">EU Navigator</h1>
        </div>
        
        <button 
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/20 transition-all rounded-xl border border-white/10 text-sm font-semibold"
        >
          <PlusCircle size={18} />
          Nuevo Proyecto
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        <h2 className="px-2 mb-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">Recientes</h2>
        {sessions.map(session => (
          <div 
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            className={`group flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
              currentSessionId === session.id 
                ? 'bg-white/20 border-white/20 shadow-lg' 
                : 'hover:bg-white/10 border-transparent'
            }`}
          >
            <MessageSquare size={16} className={currentSessionId === session.id ? 'text-white' : 'text-white/60'} />
            <span className="flex-1 text-sm truncate font-medium">
              {session.title || 'Nueva Consulta'}
            </span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDeleteSession(session.id);
              }}
              className="opacity-0 group-hover:opacity-60 hover:!opacity-100 p-1 hover:text-red-400 transition-opacity"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {sessions.length === 0 && (
          <div className="text-center py-10 text-white/30 text-xs italic">
            Sin sesiones previas
          </div>
        )}
      </div>

      <div className="p-6 border-t border-blue-800/50 bg-blue-950/20">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="text-[10px] font-bold text-white/60 uppercase tracking-tighter">Gemini 3 Flash Pro</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
