import { useState, useEffect } from 'react';

export default function TrendsView({ onBack }) {
  const [history, setHistory] = useState([]);
  const [latestAssessment, setLatestAssessment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/journal/trends');
        const data = await response.json();
        if (data.success) {
          setHistory(data.history || []);
          setLatestAssessment(data.latest_assessment || null);
        }
      } catch (error) {
        console.error("Error fetching trends:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrends();
  }, []);

  // Map sentiment labels to numerical values for plotting:
  // Positive / Joyful -> 1
  // Neutral / Stable Mood -> 0
  // Potential Loneliness / Sadness Risk -> -1
  const getSentimentValue = (label) => {
    if (label.includes("Positive")) return 1;
    if (label.includes("Loneliness") || label.includes("Sadness")) return -1;
    return 0;
  };

  // Generate SVG elements for the timeline graph
  const renderChart = () => {
    if (history.length === 0) return null;

    const width = 600;
    const height = 300;
    const paddingLeft = 80;
    const paddingRight = 50;
    const paddingTop = 60;
    const paddingBottom = 60;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Convert history items to coordinates
    const points = history.map((entry, idx) => {
      const val = getSentimentValue(entry.sentiment);
      
      // Calculate X coordinate
      const x = history.length > 1
        ? paddingLeft + (idx / (history.length - 1)) * chartWidth
        : paddingLeft + chartWidth / 2; // Center if single entry

      // Calculate Y coordinate
      // +1 maps to paddingTop (60)
      // 0 maps to paddingTop + chartHeight / 2 (150)
      // -1 maps to paddingTop + chartHeight (240)
      let y = paddingTop + chartHeight / 2; // Default to neutral
      if (val === 1) {
        y = paddingTop;
      } else if (val === -1) {
        y = paddingTop + chartHeight;
      }

      return { x, y, entry };
    });

    // Create path string
    let pathD = "";
    if (points.length > 0) {
      pathD = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        pathD += ` L ${points[i].x} ${points[i].y}`;
      }
    }

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-white border border-slate-200 rounded-3xl shadow-sm overflow-visible">
        {/* Glow Filter Definition */}
        <defs>
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid lines & Y-Axis Labels */}
        {/* Positive Grid */}
        <line x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} stroke="#f1f5f9" strokeWidth="2.5" />
        <text x={paddingLeft - 18} y={paddingTop + 4} textAnchor="end" className="text-xs font-bold fill-emerald-600 font-sans">Positive ☀️</text>

        {/* Neutral Grid */}
        <line x1={paddingLeft} y1={paddingTop + chartHeight / 2} x2={width - paddingRight} y2={paddingTop + chartHeight / 2} stroke="#f1f5f9" strokeWidth="2.5" />
        <text x={paddingLeft - 18} y={paddingTop + chartHeight / 2 + 4} textAnchor="end" className="text-xs font-bold fill-slate-500 font-sans">Stable 😐</text>

        {/* Negative Grid */}
        <line x1={paddingLeft} y1={paddingTop + chartHeight} x2={width - paddingRight} y2={paddingTop + chartHeight} stroke="#f1f5f9" strokeWidth="2.5" />
        <text x={paddingLeft - 18} y={paddingTop + chartHeight + 4} textAnchor="end" className="text-xs font-bold fill-red-500 font-sans">Risk 🌧️</text>

        {/* Connect line with glow filter */}
        {points.length > 1 && (
          <path 
            d={pathD} 
            fill="none" 
            stroke="rgb(99, 102, 241)" 
            strokeWidth="5.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            filter="url(#neon-glow)"
            className="drop-shadow-md"
          />
        )}

        {/* Data points */}
        {points.map((pt) => (
          <g key={pt.entry.id} className="group cursor-pointer">
            <circle 
              cx={pt.x} 
              cy={pt.y} 
              r="7.5" 
              fill="white" 
              stroke={
                getSentimentValue(pt.entry.sentiment) === 1 ? '#10b981' :
                getSentimentValue(pt.entry.sentiment) === -1 ? '#ef4444' : '#64748b'
              } 
              strokeWidth="4.5" 
              className="transition-all duration-200 group-hover:scale-125"
            />
            {/* Tooltip elements */}
            <rect 
              x={pt.x - 70} 
              y={pt.y - 48} 
              width="140" 
              height="34" 
              rx="10" 
              fill="#1e293b" 
              className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md"
            />
            <text 
              x={pt.x} 
              y={pt.y - 26} 
              textAnchor="middle" 
              fill="#ffffff" 
              className="text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-sans"
            >
              {pt.entry.sentiment.split(" / ")[0]} ({pt.entry.confidence}%)
            </text>
          </g>
        ))}

        {/* X-Axis labels (timestamps) */}
        {points.map((pt) => {
          const dateStr = new Date(pt.entry.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
          return (
            <text 
              key={pt.entry.id}
              x={pt.x} 
              y={height - 18} 
              textAnchor="middle" 
              className="text-[11px] font-bold fill-slate-400 font-sans"
            >
              {dateStr}
            </text>
          );
        })}
      </svg>
    );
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
          <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">Your Mental Health Trends</h1>
          <p className="text-xl text-slate-600 mt-2">
            Observe your emotional trajectories over time. All records are stored safely and locally inside your system database.
          </p>
        </header>

        {isLoading ? (
          <div className="text-center py-16 text-xl font-bold text-slate-450 animate-pulse">Retrieving history files...</div>
        ) : (
          <div className="space-y-10">
            
            {/* Top Cards row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Total Journal Checks</span>
                <span className="text-5xl font-black text-indigo-900 mt-3 block tracking-tight">{history.length}</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Latest Loneliness Level</span>
                <div className="mt-3">
                  <span className={`text-[16px] font-extrabold inline-block px-3.5 py-2 rounded-xl border ${
                    latestAssessment ? 
                      (latestAssessment.risk_level === 'High Loneliness Risk' ? 'bg-red-50 border-red-200 text-red-950' :
                       latestAssessment.risk_level === 'Moderate Loneliness Risk' ? 'bg-amber-50 border-amber-200 text-amber-950' :
                       'bg-emerald-50 border-emerald-200 text-emerald-950') 
                      : 'bg-slate-50 border-slate-205 text-slate-500 border-slate-200'
                  }`}>
                    {latestAssessment ? latestAssessment.risk_level : "No assessment yet"}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Privacy Protection</span>
                <div className="mt-3">
                  <span className="text-[15px] font-extrabold text-emerald-805 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl inline-block text-emerald-900">
                    🔒 Local SQLite Only
                  </span>
                </div>
              </div>

            </div>

            {/* SVG line chart sector */}
            <div className="bg-white/50 border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-indigo-950 mb-5 tracking-tight">Mood Over Time Timeline</h2>
              {history.length > 0 ? (
                <div className="space-y-3">
                  <div className="overflow-x-auto pb-2">
                    <div className="min-w-[500px]">
                      {renderChart()}
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 text-center font-bold uppercase tracking-wider mt-2">ℹ️ Hover over timelines dots to inspect exact AI confidence levels</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center text-slate-400 font-bold text-lg">
                  📝 No journal logs found yet. Complete a Journal entry to construct your graph.
                </div>
              )}
            </div>

            {/* List of journal summaries */}
            {history.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-indigo-950 tracking-tight">Recent Activity Log</h2>
                <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[11px] tracking-widest">
                          <th className="p-5 text-base">Date Checked</th>
                          <th className="p-5 text-base">Narrative Snapshot</th>
                          <th className="p-5 text-base">AI Classification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700 text-[15px] font-medium">
                        {[...history].reverse().slice(0, 5).map(entry => (
                          <tr key={entry.id} className="hover:bg-slate-50/40 transition-colors">
                            <td className="p-5 whitespace-nowrap text-slate-400 font-semibold">
                              {new Date(entry.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="p-5 truncate max-w-xs md:max-w-md font-semibold text-slate-650">
                              "{entry.text}"
                            </td>
                            <td className="p-5 whitespace-nowrap">
                              <span className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                                entry.sentiment.includes('Positive') ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                                entry.sentiment.includes('Loneliness') ? 'bg-red-50 border-red-200 text-red-800' :
                                'bg-slate-50 border-slate-200 text-slate-700'
                              }`}>
                                {entry.sentiment}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
