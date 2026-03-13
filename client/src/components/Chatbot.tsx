import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader2 } from 'lucide-react';

interface ChatMessage {
  id: number;
  text: string;
  sender: 'ai' | 'user';
}

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, text: "Hi there! I'm your WatuMall AI Assistant. How can I help you discover the perfect premium products today?", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Mock AI response delay
    setTimeout(() => {
      const responses = [
        "Based on your premium taste, I'd highly recommend checking out our Cybernetic Wearables section.",
        "That's a great choice. Our customers typically pair that with the Quantum Precision Watch.",
        "I can certainly help with that. Would you like me to filter the marketplace for the latest arrivals in minimalist fashion?",
        "Currently, our most popular item is the Holographic Neural Link. It's truly a next-generation experience."
      ];
      
      const aiResponse = responses[Math.floor(Math.random() * responses.length)];
      
      setMessages(prev => [...prev, { id: Date.now(), text: aiResponse, sender: 'ai' }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 rounded-full bg-holographic-gradient shadow-hologram hover:scale-110 active:scale-95 transition-all z-50 ${isOpen ? 'translate-y-20 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}
      >
        <MessageSquare className="w-6 h-6 text-white" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hologram-cyan opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-hologram-cyan"></span>
        </span>
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-0 sm:bottom-6 right-0 sm:right-6 w-full sm:w-[380px] h-[600px] max-h-[100dvh] glass-card flex flex-col z-50 transition-all duration-300 transform origin-bottom-right ${
          isOpen ? 'scale-100 opacity-100' : 'scale-75 opacity-0 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40 rounded-t-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-holographic-gradient p-[1px]">
              <div className="w-full h-full bg-black rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-hologram-cyan" />
              </div>
            </div>
            <div>
              <h3 className="font-bold holographic-text">Watu AI</h3>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span> Online
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  msg.sender === 'user' 
                    ? 'bg-holographic-gradient text-white rounded-br-none shadow-[0_4px_15px_rgba(255,0,229,0.3)]' 
                    : 'bg-white/10 text-gray-200 rounded-bl-none border border-white/10 backdrop-blur-md'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-bl-none flex gap-1 items-center">
                <div className="w-2 h-2 bg-hologram-cyan rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-hologram-cyan rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-hologram-cyan rounded-full animate-bounce"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10 bg-black/40 rounded-b-2xl backdrop-blur-xl">
          <form onSubmit={handleSend} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Watu AI..."
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-4 pr-12 focus:outline-none focus:border-hologram-cyan/50 text-sm placeholder:text-gray-600 transition-colors"
            />
            <button 
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 p-2 rounded-full text-hologram-cyan hover:bg-hologram-cyan/10 transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[10px] text-center text-gray-600 mt-2">
            AI-generated responses. May not be 100% accurate.
          </p>
        </div>
      </div>
    </>
  );
};
