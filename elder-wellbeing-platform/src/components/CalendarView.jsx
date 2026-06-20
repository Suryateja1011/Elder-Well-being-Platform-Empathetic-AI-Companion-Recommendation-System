import { useState, useEffect } from 'react';

export default function CalendarView({ onBack }) {
  const [calendarItems, setCalendarItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const fetchCalendar = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/calendar');
      const data = await response.json();
      if (data.success) {
        setCalendarItems(data.calendar);
      }
    } catch (error) {
      console.error("Error fetching calendar:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendar();
  }, []);

  const handleRemove = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/calendar/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setCalendarItems(prev => prev.filter(item => item.id !== id));
        setMessage({ text: "Activity removed from your calendar.", type: "info" });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      console.error("Error removing activity:", error);
      setMessage({ text: "Error removing activity. Try again.", type: "error" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100/50 to-indigo-50/30 text-slate-800 antialiased p-6 md:p-12 pb-24">
      <div className="max-w-4xl mx-auto">
        
        {/* Navigation Header */}
        <button 
          onClick={onBack}
          className="text-lg font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-2 mb-8 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-all cursor-pointer"
        >
          ⬅️ Back to Dashboard
        </button>

        <header className="mb-10 border-b border-slate-200 pb-6">
          <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">📅 My Activity Calendar</h1>
          <p className="text-xl text-slate-600 mt-2">
            View your scheduled activities and plan your week to build healthy habits.
          </p>
        </header>

        {message && (
          <div className={`mb-6 p-4.5 rounded-2xl border text-base font-bold shadow-sm transition-all animate-fadeIn ${
            message.type === 'error' ? 'bg-red-50 border-red-200 text-red-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
            {message.type === 'error' ? '⚠️' : '✓'} {message.text}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-16 text-xl font-bold text-slate-450 animate-pulse">Loading calendar...</div>
        ) : (
          <div className="space-y-6">
            {calendarItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {calendarItems.map(item => (
                  <div 
                    key={item.id} 
                    className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div>
                      {/* Badges */}
                      <div className="flex justify-between items-center mb-4.5">
                        <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg">
                          {item.category}
                        </span>
                        <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border ${
                          item.type === 'Digital' 
                            ? 'bg-sky-50 border-sky-200 text-sky-850' 
                            : 'bg-emerald-50 border-emerald-200 text-emerald-850'
                        }`}>
                          {item.type === 'Digital' ? '💻 Online Circle' : '📍 In-Person Event'}
                        </span>
                      </div>
                      
                      <h3 className="text-2xl font-bold text-indigo-950 mb-2.5 tracking-tight">{item.title}</h3>
                      <p className="text-slate-600 text-lg leading-relaxed mb-5">{item.description}</p>
                    </div>

                    <div>
                      {/* Effort Details */}
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 border-t border-slate-100 pt-4.5 mb-5">
                        <span>⚡</span>
                        <span><strong>Engagement:</strong> {item.effort}</span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemove(item.id)}
                        className="w-full py-3.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 hover:text-red-800 rounded-2xl font-bold text-lg transition-all flex justify-center items-center gap-2 cursor-pointer"
                      >
                        🗑️ Remove from Calendar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm max-w-lg mx-auto">
                <span className="text-5xl block mb-4">📅</span>
                <h3 className="text-2xl font-bold text-indigo-950 mb-2">No Activities Scheduled Yet</h3>
                <p className="text-slate-500 text-lg leading-relaxed mb-6">
                  Check out your personalized recommendations and click "Mark Interest" to save them to your calendar.
                </p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
