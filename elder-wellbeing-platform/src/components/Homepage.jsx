

export default function Homepage(props) {
  // Mock data representing the user's name and AI's current observation
  const userName = "Eleanor";
  const statusMessage = "The sun is shining today. It's a great afternoon to check in!";

  // Get current date representation for the user
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100/50 to-indigo-50/30 text-slate-800 antialiased p-6 md:p-12 pb-24">
      
      {/* 1. HEADER SECTOR */}
      <header className="max-w-5xl mx-auto mb-12 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/70 backdrop-blur-md border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="text-sm font-bold text-indigo-600/80 tracking-widest uppercase">{currentDate}</span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mt-1">
            Hello, <span className="gradient-text">{userName}</span>
          </h1>
          <p className="text-lg text-slate-500 mt-1">
            Welcome back to your safe well-being space.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 px-5 py-2.5 rounded-2xl text-amber-800 font-semibold text-lg shadow-sm">
          <span className="animate-pulse">☀️</span> Afternoon Mode
        </div>
      </header>

      {/* 2. DAILY INSIGHT / AI GREETING */}
      <section className="max-w-5xl mx-auto mb-10 bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
        <div className="flex gap-4 items-start">
          <div className="bg-indigo-100/80 p-3.5 rounded-2xl text-2xl flex-shrink-0">
            🤖
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Companion's Note
            </h2>
            <p className="text-xl md:text-2xl font-semibold text-slate-850 leading-relaxed italic text-slate-700">
              "{statusMessage}"
            </p>
          </div>
        </div>
      </section>

      {/* INTEGRATED WELL-BEING ASSESSMENT & TRENDS BANNER */}
      <section className="max-w-5xl mx-auto mb-10 bg-gradient-to-br from-indigo-600 to-indigo-800 text-white rounded-3xl p-6 md:p-8 shadow-lg shadow-indigo-600/10 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="relative z-10 flex-1">
          <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-xl border border-white/10">Scientific Check-in</span>
          <h2 className="text-3xl md:text-4xl font-extrabold mt-4 tracking-tight">Evaluate Your Well-being</h2>
          <p className="text-lg text-indigo-100 mt-2 max-w-xl leading-relaxed">
            Take our brief, UCLA-validated Loneliness Assessment to unlock custom-tailored local activities and monitor your emotional trends.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 flex-shrink-0 w-full lg:w-auto relative z-10 justify-center items-center">
          <button 
            onClick={props.onOpenAssessment}
            className="w-full sm:w-auto bg-white text-indigo-950 font-bold px-7 py-4.5 rounded-2xl shadow-md hover:bg-slate-50 transition-all hover:scale-[1.02] active:scale-[0.98] text-lg cursor-pointer text-center"
          >
            📋 Start Assessment
          </button>
          <button 
            onClick={props.onOpenTrends}
            className="w-full sm:w-auto bg-indigo-950/40 border border-indigo-400/40 hover:bg-indigo-900/60 text-white font-bold px-7 py-4.5 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] text-lg cursor-pointer text-center"
          >
            📊 View My Trends
          </button>
        </div>
      </section>

      {/* 3. PRIMARY ACTION NAVIGATION BOARDS */}
      <main className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card A: Companion Chat */}
        <button 
          onClick={props.onOpenChat}
          className="card-hover-effect flex flex-col text-left bg-indigo-650 hover:bg-indigo-700 text-white p-8 rounded-3xl shadow-md cursor-pointer border border-indigo-700/30 relative overflow-hidden bg-indigo-600"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
          <div className="text-4xl mb-4 bg-white/10 w-14 h-14 rounded-2xl flex items-center justify-center border border-white/10">💬</div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2">Talk to Companion</h3>
          <p className="text-lg text-indigo-100/90 leading-relaxed">
            Have a warm, empathetic conversation, play a word game, or just share what's on your mind.
          </p>
        </button>

        {/* Card B: Daily Journal */}
        <button 
          onClick={props.onOpenJournal}
          className="card-hover-effect flex flex-col text-left bg-emerald-650 hover:bg-emerald-700 text-white p-8 rounded-3xl shadow-md cursor-pointer border border-emerald-700/30 relative overflow-hidden bg-emerald-600"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
          <div className="text-4xl mb-4 bg-white/10 w-14 h-14 rounded-2xl flex items-center justify-center border border-white/10">✍️</div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2">Write in Journal</h3>
          <p className="text-lg text-emerald-100/90 leading-relaxed">
            Record your thoughts or speak your mind. Our backend AI helps map your emotional health patterns.
          </p>
        </button>

        {/* Card C: Activity Suggestions */}
        <button 
          onClick={props.onOpenRecommendations}
          className="card-hover-effect flex flex-col text-left bg-amber-500 hover:bg-amber-600 text-slate-950 p-8 rounded-3xl shadow-md cursor-pointer border border-amber-600/30 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="text-4xl mb-4 bg-white/20 w-14 h-14 rounded-2xl flex items-center justify-center border border-white/20">🎨</div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2 text-slate-955">Social & Activities</h3>
          <p className="text-lg text-slate-800 leading-relaxed">
            Discover community events, creative online circles, and hobbies recommended just for you.
          </p>
        </button>

        {/* Card D: Saved Activity Calendar */}
        <button 
          onClick={props.onOpenCalendar}
          className="card-hover-effect flex flex-col text-left bg-sky-500 hover:bg-sky-600 text-white p-8 rounded-3xl shadow-md cursor-pointer border border-sky-600/30 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="text-4xl mb-4 bg-white/20 w-14 h-14 rounded-2xl flex items-center justify-center border border-white/20">📅</div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2">My Calendar</h3>
          <p className="text-lg text-sky-50 leading-relaxed">
            Manage your scheduled group sessions, learning circles, and local walks.
          </p>
        </button>

        {/* Card E: Ageism Awareness */}
        <button 
          onClick={props.onOpenAgeism}
          className="card-hover-effect flex flex-col text-left bg-white border border-slate-200/80 hover:border-indigo-100 text-slate-800 p-8 rounded-3xl shadow-sm cursor-pointer relative overflow-hidden col-span-1 md:col-span-2"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-full blur-2xl"></div>
          <div className="text-4xl mb-4 bg-slate-100 w-14 h-14 rounded-2xl flex items-center justify-center border border-slate-200/50">🧠</div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2 text-indigo-950">Ageism Awareness</h3>
          <p className="text-lg text-slate-500 leading-relaxed">
            Explore interactive micro-lessons designed to challenge stereotypes and boost cognitive vitality.
          </p>
        </button>

      </main>

      {/* 4. ACCESSIBILITY OVERLAY TOOLBAR (FOOTER) */}
      <footer className="max-w-5xl mx-auto mt-16 pt-8 border-t border-slate-200 flex flex-col sm:flex-row gap-6 justify-between items-center text-slate-500">
        <p className="text-lg text-center sm:text-left">Need immediate help or feeling overwhelmed? Press the emergency button.</p>
        <button className="bg-red-600 hover:bg-red-700 text-white px-7 py-3.5 rounded-2xl font-bold text-xl shadow-lg shadow-red-500/10 hover:shadow-red-500/20 active:scale-[0.98] transition-all cursor-pointer">
          🚨 Get Assistance
        </button>
      </footer>

    </div>
  );
}