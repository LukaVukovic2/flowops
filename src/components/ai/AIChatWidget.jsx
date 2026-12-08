/**
 * AI Chat Widget Component
 * Floating chatbot widget for self-service support
 * Requirements: 7.1, 7.5
 */

import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader, AlertCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: 'Pozdrav! Ja sam AI asistent za FlowOps platformu. Mogu vam pomoći s uobičajenim IT problemima poput:\n\n• Resetiranja lozinke\n• VPN problema\n• Problema s printerima\n• Email problema\n• Osnovnih mrežnih problema\n\nO čemu biste željeli razgovarati?',
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [isOpen]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setError(null);

    // Add user message to chat
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newUserMessage]);

    // Send to API
    setIsLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3000/api/v1/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await response.json();

      if (data.success) {
        // Add AI response to chat
        const aiMessage = {
          role: 'assistant',
          content: data.data.message,
          timestamp: data.data.timestamp
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        // Handle API error
        setError(data.error.message || 'Došlo je do greške pri slanju poruke');
        
        // Add error message to chat
        const errorMessage = {
          role: 'assistant',
          content: data.error.message || 'Nažalost, trenutno ne mogu odgovoriti. Molimo pokušajte kasnije ili otvorite ticket.',
          timestamp: new Date().toISOString(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setError('Greška pri povezivanju s AI asistentom');
      
      const errorMessage = {
        role: 'assistant',
        content: 'Nažalost, došlo je do greške pri povezivanju. Provjerite internetsku vezu ili pokušajte kasnije.',
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    // Reinitialize with welcome message
    setMessages([
      {
        role: 'assistant',
        content: 'Razgovor je obrisan. O čemu biste željeli razgovarati?',
        timestamp: new Date().toISOString()
      }
    ]);
  };

  // Don't show widget if user is not logged in
  if (!user) {
    return null;
  }

  // Don't show widget for Administrators (they solve problems, not ask for help)
  if (user.role === 'Administrator') {
    return null;
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-primary-500 hover:bg-primary-600 text-white rounded-full p-4 shadow-lg transition-all duration-200 hover:scale-110 z-50"
          aria-label="Otvori AI asistenta"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-gray-800 border border-gray-700 rounded-lg shadow-2xl flex flex-col z-50">
          {/* Header */}
          <div className="bg-primary-600 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle size={20} />
              <div>
                <h3 className="font-semibold">AI Asistent</h3>
                <p className="text-xs text-primary-100">Online • Ovdje za pomoć</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearChat}
                className="hover:bg-primary-700 p-1 rounded transition-colors"
                title="Obriši razgovor"
              >
                <RotateCcw size={18} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-primary-700 p-1 rounded transition-colors"
                aria-label="Zatvori chat"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white'
                      : msg.isError
                      ? 'bg-red-900/30 border border-red-500/50 text-red-200'
                      : 'bg-gray-800 border border-gray-700 text-gray-100'
                  }`}
                >
                  {msg.isError && (
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle size={16} className="text-red-400" />
                      <span className="text-xs text-red-400">Greška</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString('hr-HR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 flex items-center gap-2">
                  <Loader size={16} className="animate-spin text-primary-400" />
                  <span className="text-sm text-gray-300">AI razmišlja...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-red-900/50 border-t border-red-500/50 px-4 py-2 flex items-center gap-2">
              <AlertCircle size={16} className="text-red-400" />
              <p className="text-xs text-red-200">{error}</p>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-700 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Upišite poruku..."
                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 transition-colors"
                aria-label="Pošalji poruku"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              AI može praviti greške. Za složenije probleme otvorite ticket.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default AIChatWidget;
