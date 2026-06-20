import { useState, useEffect } from 'react';

export default function RecommendationsView({ onBack }) {
  const [recommendations, setRecommendations] = useState([]);
  const [riskLevel, setRiskLevel] = useState("Loading...");
  const [filterType, setFilterType] = useState('All');
  const [savedActivities, setSavedActivities] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendationsAndCalendar = async () => {
      try {
        // Fetch recommendations
        const recResponse = await fetch('http://127.0.0.1:8000/api/recommendations');
        const recData = await recResponse.json();
        
        // Fetch calendar items to set initial marked states
        const calResponse = await fetch('http://127.0.0.1:8000/api/calendar');
        const calData = await calResponse.json();
        
        let initialSaved = {};
        if (calData.success) {
          calData.calendar.forEach(item => {
            // Index by title or activity_id to match recommendation state
            initialSaved[item.title] = item.id;
          });
        }
        setSavedActivities(initialSaved);

        if (recData.success) {
          setRecommendations(recData.recommendations);
          setRiskLevel(recData.risk_level);
        } else {
          setRiskLevel("No profile found");
        }
      } catch (error) {
        console.error("Error fetching recommendations and calendar:", error);
        setRiskLevel("Offline Mode (No assessment saved yet)");
        setRecommendations([
          { id: 1, title: "Interactive Story Circle", description: "Share stories and memories with other community members and students in a virtual weekly circle.", category: "Intergenerational", type: "Digital", effort: "Low-pressure social" },
          { id: 2, title: "Local Senior Nature Walk", description: "A light morning walk through local parks led by community volunteers. Great for physical and social wellbeing.", category: "Active & Hobbies", type: "Physical", effort: "Moderate physical & high social" },
          { id: 6, title: "Memoir & Local History Writing Workshop", description: "Record your life stories, share local history, and write memoirs with supportive peers.", category: "Creative & Educational", type: "Physical", effort: "Low physical & high creative" }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendationsAndCalendar();
  }, []);

  const toggleSave = async (activity) => {
    const isSaved = savedActivities[activity.title];
    if (isSaved) {
      // Remove it from calendar
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/calendar/${isSaved}`, {
          method: 'DELETE'
        });
        const data = await response.json();
        if (data.success) {
          setSavedActivities(prev => {
            const copy = { ...prev };
            delete copy[activity.title];
            return copy;
          });
        }
      } catch (error) {
        console.error("Error unscheduling activity:", error);
      }
    } else {
      // Add it to calendar
      try {
        const response = await fetch('http://127.0.0.1:8000/api/calendar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(activity)
        });
        const data = await response.json();
        if (data.success) {
          // Refetch calendar to get the new database item ID
          const calResponse = await fetch('http://127.0.0.1:8000/api/calendar');
          const calData = await calResponse.json();
          if (calData.success) {
            const addedItem = calData.calendar.find(i => i.title === activity.title);
            if (addedItem) {
              setSavedActivities(prev => ({
                ...prev,
                [activity.title]: addedItem.id
              }));
            }
          }
        }
      } catch (error) {
        console.error("Error scheduling activity:", error);
      }
    }
  };

  const filteredList = recommendations.filter(item => {
    if (filterType === 'All') return true;
    return item.type === filterType;
  });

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

        <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">Your Activity Recommendations</h1>
            <p className="text-xl text-slate-550 mt-2 text-slate-605">
              Discover community circles and local events personalized to boost your mental and social well-being.
            </p>
          </div>
          
          <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm flex flex-col items-start md:items-end flex-shrink-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Well-being Status</span>
            <span className={`text-[16px] font-extrabold mt-1.5 px-3 py-1.5 rounded-lg border ${
              riskLevel.includes('High') ? 'bg-red-50 border-red-200 text-red-900' :
              riskLevel.includes('Moderate') ? 'bg-amber-50 border-amber-200 text-amber-900' :
              riskLevel.includes('Low') ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
              'bg-indigo-50 border-indigo-200 text-indigo-900'
            }`}>
              {riskLevel}
            </span>
          </div>
        </header>

        {isLoading ? (
          <div className="text-center py-16 text-xl font-bold text-slate-450 animate-pulse">Loading recommendations...</div>
        ) : (
          <div className="space-y-8">
            {/* Filter buttons */}
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-5">
              <span className="text-[16px] font-bold text-slate-400 uppercase tracking-wider mr-2">Filter Category:</span>
              {['All', 'Physical', 'Digital'].map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-lg transition-all cursor-pointer ${
                    filterType === type 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-650/10' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {type === 'All' ? '🌐 Show All' : type === 'Physical' ? '📍 In-person' : '💻 Online'}
                </button>
              ))}
            </div>

            {/* Recommendations grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredList.length > 0 ? (
                filteredList.map(activity => (
                  <div 
                    key={activity.id} 
                    className="card-hover-effect bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      {/* Category Badges */}
                      <div className="flex justify-between items-center mb-4.5">
                        <span className="bg-slate-100/80 border border-slate-200/50 text-slate-600 text-xs font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg">
                          {activity.category}
                        </span>
                        <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border ${
                          activity.type === 'Digital' 
                            ? 'bg-sky-50 border-sky-200 text-sky-850' 
                            : 'bg-emerald-50 border-emerald-200 text-emerald-850'
                        }`}>
                          {activity.type === 'Digital' ? '💻 Online Circle' : '📍 In-Person Event'}
                        </span>
                      </div>
                      
                      <h3 className="text-2xl font-bold text-indigo-950 mb-2.5 tracking-tight">{activity.title}</h3>
                      <p className="text-slate-600 text-lg leading-relaxed mb-5">{activity.description}</p>
                    </div>

                    <div>
                      {/* Details row */}
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-450 border-t border-slate-100 pt-4.5 mb-5 text-slate-500">
                        <span>⚡</span>
                        <span><strong>Engagement:</strong> {activity.effort}</span>
                      </div>

                      {/* Action button */}
                      <button
                        onClick={() => toggleSave(activity)}
                        className={`w-full py-4 rounded-2xl font-bold text-lg transition-all flex justify-center items-center gap-2 cursor-pointer ${
                          savedActivities[activity.title]
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-950 hover:bg-emerald-100'
                            : 'bg-indigo-50 border border-indigo-100 text-indigo-900 hover:bg-indigo-100'
                        }`}
                      >
                        {savedActivities[activity.title] ? (
                          <>✓ Added to Calendar</>
                        ) : (
                          <>＋ Mark Interest</>
                        )}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-16 text-lg text-slate-400 font-bold bg-white rounded-3xl border border-slate-200">
                  No matching activities found for filters.
                </div>
              )}
            </div>

            {/* Scientific backing tip */}
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>
              <div className="flex gap-4">
                <span className="text-2xl mt-0.5">💡</span>
                <div>
                  <h4 className="font-bold text-indigo-900 text-lg mb-1">Platform Insight:</h4>
                  <p className="text-indigo-950/80 text-base leading-relaxed">
                    Seniors in high-loneliness risk categories benefit significantly more from low-pressure 1-on-1 virtual connect points (such as telephone companion programs) because they build psychological safety before migrating to large physical group sessions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
