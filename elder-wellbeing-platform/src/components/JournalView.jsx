import { useState } from 'react';

export default function JournalView({ onBack }) {
  const [entry, setEntry] = useState('');
  const [isListening, setIsListening] = useState(false);

  // A mock handle function for saving the text later
  const handleSave = async (e) => {
    e.preventDefault();
    if (!entry.trim()) return alert("Please type something first!");

    try {
      // Send the text directly to your local Python server
      const response = await fetch('http://127.0.0.1:8000/api/journal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: entry }),
      });

      const data = await response.json();

      if (data.success) {
        alert(`Successfully connected to Python Backend!\n\nAI Analysis Result: This text feels "${data.analysis.sentiment_detected}"`);
        setEntry('');
        onBack(); // Go back to homepage dashboard
      }
    } catch (error) {
      console.error("Connection Error:", error);
      alert("Could not reach the Python server. Make sure your backend terminal is running!");
    }
  };

  // Improved simulated voice input action
  const toggleVoice = () => {
    setIsListening(true);
    // Simulate speech-to-text loading delay for a premium interactive feel
    setTimeout(() => {
      setEntry(prev => {
        const text = "Today was a peaceful day. My neighbor stopped by to say hello, which made me smile.";
        return prev ? prev + " " + text : text;
      });
      setIsListening(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100/50 to-indigo-50/30 text-slate-800 antialiased p-6 md:p-12 pb-24">
      <div className="max-w-3xl mx-auto">
        
        {/* Navigation Header */}
        <button 
          onClick={onBack}
          className="text-lg font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-2 mb-8 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-all cursor-pointer"
        >
          ⬅️ Back to Dashboard
        </button>

        <header className="mb-8">
          <h1 className="text-4xl font-bold text-indigo-900">Your Daily Journal</h1>
          <p className="text-xl text-slate-600 mt-2">
            Take your time. Share how you're feeling, what you did today, or whatever is on your mind.
          </p>
        </header>

        {/* Journal Form */}
        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            
            {/* Listening Indicator Mask */}
            {isListening && (
              <div className="absolute inset-0 bg-indigo-600/5 backdrop-blur-[1px] flex flex-col justify-center items-center z-15">
                <div className="bg-indigo-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl animate-voice-active">
                  🎙️
                </div>
                <span className="text-indigo-850 font-bold mt-4 text-lg">Listening to your voice...</span>
              </div>
            )}

            {/* Text Input Area */}
            <textarea
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              placeholder="Start writing or typing your thoughts here..."
              className="w-full min-h-[300px] text-xl p-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100/60 focus:border-indigo-400 resize-none leading-relaxed"
            />

            {/* Accessibility Micro-Action Button */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center mt-6 pt-4 border-t border-slate-100 gap-4">
              <button
                type="button"
                onClick={toggleVoice}
                disabled={isListening}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-6 py-3.5 rounded-xl font-bold text-[16px] flex items-center justify-center gap-2 transition-all cursor-pointer border border-indigo-100 active:scale-[0.98]"
              >
                🎙️ Speak Instead (Voice-to-Text)
              </button>
              <div className="flex justify-between items-center sm:justify-end gap-3 text-slate-450 font-semibold text-sm text-slate-500">
                <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/50">
                  {entry.length} characters
                </span>
                <span>•</span>
                <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/50">
                  {entry.split(/\s+/).filter(Boolean).length} words
                </span>
              </div>
            </div>

          </div>

          {/* Core Action Button */}
          <button
            type="submit"
            className="w-full bg-emerald-650 hover:bg-emerald-700 text-white font-extrabold text-2xl py-5 rounded-3xl shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer bg-emerald-600 shadow-emerald-500/10 border border-emerald-700/25"
          >
            🔒 Save My Journal Entry Securely
          </button>
        </form>

        {/* Psychological Insight Box */}
        <div className="mt-8 bg-amber-50/50 border border-amber-200/60 rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/5 rounded-full blur-2xl"></div>
          <div className="flex gap-4">
            <span className="text-2xl mt-0.5">💡</span>
            <div>
              <h4 className="font-bold text-amber-900 text-lg mb-1">Why journaling matters:</h4>
              <p className="text-slate-700 text-base leading-relaxed">
                Research in applied psychology shows that expressing daily narratives reduces stress levels and lowers emotional loneliness parameters by giving structure to your inner experiences.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}