
import React from 'react';
import { Message } from '../types';
import { User, ShieldCheck } from 'lucide-react';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${isUser ? 'ml-3 bg-slate-200' : 'mr-3 eu-blue shadow-lg'}`}>
          {isUser ? (
            <User size={20} className="text-slate-600" />
          ) : (
            <ShieldCheck size={20} className="text-white" />
          )}
        </div>
        <div className={`relative px-4 py-3 rounded-2xl shadow-sm ${
          isUser 
            ? 'bg-slate-700 text-white rounded-tr-none' 
            : 'bg-white border border-slate-100 rounded-tl-none'
        }`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium mb-1 opacity-70 uppercase tracking-tight text-[10px]">
            {isUser ? 'Usuario' : 'Experto UE'}
          </p>
          <div className="prose prose-sm max-w-none text-sm leading-relaxed">
            {message.content}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;

// Simple Lucide icons used here
import { LucideProps } from 'lucide-react';
