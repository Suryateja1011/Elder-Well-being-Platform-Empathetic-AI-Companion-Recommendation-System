import { useState } from 'react';

export default function AssessmentView({ onBack, onOpenRecommendations }) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    ucla1: 1,
    ucla2: 1,
    ucla3: 1,
    social_contacts: 3,
    exercise: 2
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const uclaOptions = [
    { label: "Hardly Ever 🌿", value: 1 },
    { label: "Some of the Time 💫", value: 2 },
    { label: "Often 🌧️", value: 3 }
  ];

  const handleSelectAnswer = (field, val) => {
    setAnswers(prev => ({ ...prev, [field]: val }));
  };

  const handleNext = () => {
    setStep(prev => prev + 1);
  };

  const handlePrev = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/assess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(answers),
      });

      const data = await response.json();
      if (data.success) {
        setResult(data);
      } else {
        alert("Assessment error: " + (data.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Connection Error:", error);
      alert("Could not connect to backend server. Make sure the uvicorn terminal is running!");
    } finally {
      setIsSubmitting(false);
    }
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

        {!result ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
            {/* Header info */}
            <div className="mb-8 border-b border-slate-150 pb-6">
              <h1 className="text-3xl md:text-4xl font-extrabold text-indigo-900 tracking-tight">Well-being & Loneliness Risk Assessment</h1>
              <p className="text-lg text-slate-500 mt-2 leading-relaxed">
                This short scientific check-in is based on the UCLA Loneliness scale and lifestyle indicators. It helps evaluate emotional wellness and suggests supportive activities.
              </p>
              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-3 rounded-full mt-6 overflow-hidden border border-slate-200/50">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-indigo-700 h-full transition-all duration-300"
                  style={{ width: `${(step / 5) * 100}%` }}
                />
              </div>
              <div className="text-right text-sm text-slate-400 mt-2 font-bold uppercase tracking-wider">Question {step} of 5</div>
            </div>

            {/* Question 1 */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-indigo-955 leading-snug">
                  1. How often do you feel that you lack companionship?
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  {uclaOptions.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectAnswer('ucla1', opt.value)}
                      className={`py-5 px-6 text-xl text-left rounded-2xl border-2 transition-all font-semibold cursor-pointer active:scale-[0.99] flex justify-between items-center ${
                        answers.ucla1 === opt.value
                          ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-650 bg-white hover:bg-slate-50/30'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {answers.ucla1 === opt.value && <span className="text-indigo-650 text-2xl font-black">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Question 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-indigo-955 leading-snug">
                  2. How often do you feel left out?
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  {uclaOptions.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectAnswer('ucla2', opt.value)}
                      className={`py-5 px-6 text-xl text-left rounded-2xl border-2 transition-all font-semibold cursor-pointer active:scale-[0.99] flex justify-between items-center ${
                        answers.ucla2 === opt.value
                          ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-650 bg-white hover:bg-slate-50/30'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {answers.ucla2 === opt.value && <span className="text-indigo-650 text-2xl font-black">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Question 3 */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-indigo-955 leading-snug">
                  3. How often do you feel isolated from others?
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  {uclaOptions.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectAnswer('ucla3', opt.value)}
                      className={`py-5 px-6 text-xl text-left rounded-2xl border-2 transition-all font-semibold cursor-pointer active:scale-[0.99] flex justify-between items-center ${
                        answers.ucla3 === opt.value
                          ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-650 bg-white hover:bg-slate-50/30'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {answers.ucla3 === opt.value && <span className="text-indigo-650 text-2xl font-black">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Question 4 */}
            {step === 4 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-indigo-955 leading-snug">
                  4. About how many times a week do you talk to family, friends, or neighbors?
                </h2>
                <div className="flex flex-col items-center space-y-4 py-8 bg-slate-50/50 border border-slate-100 rounded-3xl p-6">
                  <div className="text-6xl font-black text-indigo-900 bg-white border border-slate-200 px-10 py-5 rounded-3xl shadow-sm tracking-tight flex items-baseline gap-1">
                    {answers.social_contacts}
                    <span className="text-lg font-bold text-slate-400">/wk</span>
                  </div>
                  <div className="text-base text-slate-500 font-semibold uppercase tracking-wider">Social Interaction Frequency</div>
                  <input
                    type="range"
                    min="0"
                    max="14"
                    value={answers.social_contacts}
                    onChange={(e) => handleSelectAnswer('social_contacts', parseInt(e.target.value))}
                    className="w-full max-w-md h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-4"
                  />
                  <div className="flex justify-between w-full max-w-md px-2 text-sm text-slate-400 font-bold uppercase mt-2">
                    <span>0 (Isolated)</span>
                    <span>7 (Daily check)</span>
                    <span>14+ (Active social)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Question 5 */}
            {step === 5 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-indigo-955 leading-snug">
                  5. How many days a week do you participate in active hobbies or exercise?
                </h2>
                <div className="flex flex-col items-center space-y-4 py-8 bg-slate-50/50 border border-slate-100 rounded-3xl p-6">
                  <div className="text-6xl font-black text-indigo-900 bg-white border border-slate-200 px-10 py-5 rounded-3xl shadow-sm tracking-tight flex items-baseline gap-1">
                    {answers.exercise}
                    <span className="text-lg font-bold text-slate-400">days</span>
                  </div>
                  <div className="text-base text-slate-500 font-semibold uppercase tracking-wider">Weekly Physical & Hobby Days</div>
                  <input
                    type="range"
                    min="0"
                    max="7"
                    value={answers.exercise}
                    onChange={(e) => handleSelectAnswer('exercise', parseInt(e.target.value))}
                    className="w-full max-w-md h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-4"
                  />
                  <div className="flex justify-between w-full max-w-md px-2 text-sm text-slate-400 font-bold uppercase mt-2">
                    <span>0 days</span>
                    <span>3-4 days</span>
                    <span>7 days</span>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mt-10 pt-6 border-t border-slate-100">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-6 py-4 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-lg font-bold rounded-2xl transition-all cursor-pointer border border-slate-200/50"
                >
                  ⬅️ Back
                </button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-lg font-bold rounded-2xl shadow-md transition-all cursor-pointer"
                >
                  Next Question ➡️
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-lg font-bold rounded-2xl shadow-md transition-all cursor-pointer active:scale-[0.98]"
                >
                  {isSubmitting ? "Calculating..." : "Submit Assessment 📋"}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* RESULT BLOCK */
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-8 animate-message">
            <header className="text-center pb-6 border-b border-slate-100">
              <span className="text-sm font-bold text-indigo-500 uppercase tracking-widest block">Your Personal Profile</span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Assessment Complete</h2>
              
              {/* Thermometer / Visual Meter */}
              <div className="flex flex-col items-center mt-8">
                <div className="text-6xl font-black text-indigo-900 tracking-tight">{result.score}%</div>
                <div className="text-base text-slate-400 mt-1.5 font-bold uppercase tracking-wider">Composite Wellness Indicator</div>
                
                {/* Visual bar indicator */}
                <div className="w-full max-w-md bg-slate-100 h-6.5 rounded-full mt-5 overflow-hidden border border-slate-200 relative shadow-inner">
                  <div 
                    className={`h-full transition-all duration-700 rounded-full ${
                      result.risk_level === 'High Loneliness Risk' ? 'bg-gradient-to-r from-red-400 to-red-500' :
                      result.risk_level === 'Moderate Loneliness Risk' ? 'bg-gradient-to-r from-amber-400 to-amber-500' : 
                      'bg-gradient-to-r from-emerald-400 to-emerald-500'
                    }`}
                    style={{ width: `${result.score}%` }}
                  />
                </div>
              </div>

              {/* Status Badge */}
              <div className="mt-8">
                <span className={`px-7 py-3.5 rounded-2xl text-xl font-extrabold shadow-sm border ${
                  result.risk_level === 'High Loneliness Risk' ? 'bg-red-50 border-red-200 text-red-950' :
                  result.risk_level === 'Moderate Loneliness Risk' ? 'bg-amber-50 border-amber-200 text-amber-950' :
                  'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}>
                  {result.risk_level}
                </span>
              </div>
            </header>

            {/* Explanation box */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 md:p-8 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
              <h3 className="text-xl font-bold text-indigo-950 flex items-center gap-2">
                <span>🔍</span> Insight & Clinical Interpretation
              </h3>
              
              {result.risk_level === 'High Loneliness Risk' && (
                <p className="text-lg text-slate-705 leading-relaxed text-slate-600">
                  Your assessment indicates that you are feeling significantly disconnected. This is very common, and you don't have to navigate it alone. Psychological research shows that even small weekly 1-on-1 virtual connect points or structured memoirs writing can dramatically lower stress and reverse loneliness indices. 
                </p>
              )}
              {result.risk_level === 'Moderate Loneliness Risk' && (
                <p className="text-lg text-slate-705 leading-relaxed text-slate-600">
                  You are expressing some indicators of loneliness. You have standard connect points but there's a strong opportunity to buffer your mood. Participating in shared learning groups, light social walking circles, or digital trivia helps provide cognitive structure and regular positive social interactions.
                </p>
              )}
              {result.risk_level === 'Low Loneliness Risk' && (
                <p className="text-lg text-slate-705 leading-relaxed text-slate-600">
                  Great! Your indicators show a robust level of social interaction and active engagement. Maintaining these healthy habits is key. Participating in collaborative projects like community gardening and active hobbies is a perfect way to keep your emotional and cognitive well-being at peak levels!
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <button
                type="button"
                onClick={onOpenRecommendations}
                className="px-8 py-5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-xl rounded-2xl shadow-md transition-all text-center flex-1 cursor-pointer"
              >
                🎉 See Personalized Activities
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-8 py-5 bg-white border border-slate-350 hover:bg-slate-50 text-slate-750 font-bold text-xl rounded-2xl transition-all text-center flex-1 cursor-pointer border-slate-300 text-slate-700"
              >
                Dashboard Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
