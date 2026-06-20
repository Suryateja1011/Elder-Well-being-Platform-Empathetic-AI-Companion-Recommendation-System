import { useState, useRef, useEffect } from 'react';

export default function ChatView({ onBack }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Hello! I'm your well-being companion. I was just thinking about you. How has your day been so far?",
      time: "Just now"
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // 1. Instantly display what the user wrote on the screen
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    const typedText = inputText;
    setInputText('');
    setIsTyping(true); // Show a typing indicator while local model thinks

    try {
      // 2. Stream the message to your live Python chat route
      const response = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: typedText }),
      });

      const data = await response.json();

      // 3. Render the real response from the BlenderBot model
      if (data.success) {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        throw new Error(data.reply || "Backend failed to generate text");
      }
    } catch (error) {
      console.error("Chat Server Connection Error:", error);
      // Friendly fallback UI if network drops or server isn't running
      setMessages(prev => [...prev, {
        id: Date.now() + 2,
        sender: 'bot',
        text: "I'm right here listening, but I had trouble reaching my server brain. How are you feeling?",
        time: "Just now"
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-6 md:p-12 pb-24">
      <div className="max-w-5xl mx-auto">
        
        {/* Navigation Header */}
        <button 
          onClick={onBack}
          className="text-lg font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-2 mb-8 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-all cursor-pointer"
        >
          ⬅️ Back to Dashboard
        </button>

        <header className="mb-8">
          <h1 className="text-4xl font-bold text-indigo-900">Your Companion Chat</h1>
          <p className="text-xl text-slate-600 mt-2">
            A safe, private space to talk, share feelings, or just pass the time with a friendly companion.
          </p>
        </header>

        {/* Main Grid: Chat Box + Tips Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Chat Container (Left) */}
          <div className="lg:col-span-2 flex flex-col bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm h-[600px]">
            
            {/* Companion Info Header */}
            <div className="bg-indigo-50/50 border-b border-slate-100 p-4.5 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-indigo-150 text-indigo-800 rounded-full flex items-center justify-center text-xl font-bold bg-indigo-100">
                  🤖
                </div>
                <div>
                  <h3 className="font-bold text-indigo-950 text-lg">Companion AI</h3>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
                    Online & Ready
                  </div>
                </div>
              </div>
              <div className="text-sm font-semibold text-slate-400">
                Local Chat Session
              </div>
            </div>

            {/* Messages Scroll Sector */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/40 space-y-4">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] animate-message ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  {/* Chat Avatar */}
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                    msg.sender === 'user' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {msg.sender === 'user' ? 'ME' : '🤖'}
                  </div>

                  {/* Bubble content */}
                  <div>
                    <div className={`p-4 rounded-2xl shadow-sm text-[16px] leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-indigo-650 text-white rounded-tr-none bg-indigo-600' 
                        : 'bg-white border border-slate-200/60 text-slate-800 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                    <div className={`text-[11px] text-slate-400 font-semibold mt-1 ${
                      msg.sender === 'user' ? 'text-right mr-1' : 'ml-1'
                    }`}>
                      {msg.time}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Loader Indicator */}
              {isTyping && (
                <div className="flex gap-3 max-w-[85%] animate-message">
                  <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm">
                    🤖
                  </div>
                  <div className="bg-white border border-slate-200/60 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form Sector */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white flex gap-3">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a warm message, share a thought..."
                className="flex-grow p-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100/50 text-lg transition-all"
              />
              <button 
                type="submit" 
                className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.97] text-white font-bold rounded-2xl shadow-md transition-all text-lg cursor-pointer flex items-center gap-1.5"
              >
                Send ➡️
              </button>
            </form>
          </div>

          {/* Guidelines Sidebar (Right) */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-indigo-950 mb-4 border-b border-slate-100 pb-2">💡 Conversation Starters</h3>
              <ul className="space-y-3.5 text-[15px] text-slate-600">
                <li className="flex gap-2 items-start">
                  <span>✨</span>
                  <span><strong>Tell the AI about your day:</strong> "Today, I went for a light nature walk and the weather was lovely."</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span>✨</span>
                  <span><strong>Vent or seek warm feedback:</strong> "I've been feeling a bit disconnected lately. What's a good way to cope?"</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span>✨</span>
                  <span><strong>Request a quick game:</strong> "Let's play a simple 20 questions game!"</span>
                </li>
              </ul>
            </div>

            <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6">
              <h3 className="font-bold text-indigo-900 mb-2">🔒 Privacy Information</h3>
              <p className="text-indigo-950/80 text-sm leading-relaxed">
                Your conversations are sent directly to your local Python server running on your computer. None of your chat histories are sent to outside clouds or third-party web entities, keeping your discussions private and safe.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}