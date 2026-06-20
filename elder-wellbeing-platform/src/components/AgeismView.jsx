import { useState } from 'react';

const SCENARIOS = [
  {
    id: 1,
    title: "1. Self-Directed Limits",
    situation: "Eleanor is thinking about taking a digital drawing class, but she hesitates, saying: 'At my age, I'm just too old to learn how to use these new tablet devices. Technology is for the younger generation.'",
    question: "Which response best challenges this self-directed stereotype?",
    options: [
      {
        text: "She should accept that older brains struggle with new tech and stick to traditional painting.",
        isCorrect: false,
        explanation: "This response reinforces the false decline myth. It discourages mental stimulation which is actually vital for senior cognitive health."
      },
      {
        text: "She should sign up. Neuroplasticity continues throughout life, and learning new tools builds cognitive reserve.",
        isCorrect: true,
        explanation: "Correct! Applied psychology shows that neuroplasticity—the brain's ability to reorganize and build new pathways—remains active at 80 and beyond. Learning new tools is one of the best ways to combat cognitive decline."
      }
    ]
  },
  {
    id: 2,
    title: "2. The Doctor's Office",
    situation: "Arthur visits his primary care doctor complaining of lower back pain. The doctor smiles and says: 'Well, Arthur, you are 78 years old. What do you expect? Back pain is just part of getting old.'",
    question: "What is the psychological or advocacy concern with the doctor's explanation?",
    options: [
      {
        text: "The doctor is right. Joint deterioration is uniform, and medical treatment is ineffective at 78.",
        isCorrect: false,
        explanation: "This is a form of institutionalized ageism. It leads to under-treating manageable pain and reduces the quality of life for seniors."
      },
      {
        text: "The doctor is showing clinical bias. Back pain is a pathology, not an age. His left knee is 78 too and doesn't hurt!",
        isCorrect: true,
        explanation: "Correct! Attributing treatable symptoms simply to 'getting old' is a widespread medical bias. It ignores specific diagnoses. Arthur has the right to diagnostic investigation and pain management regardless of age."
      }
    ]
  },
  {
    id: 3,
    title: "3. Well-Intentioned Family",
    situation: "Margaret's adult children start doing all of her online banking, grocery shopping, and event planning for her without asking, stating: 'We just want to protect you and make your life easy.' Margaret feels sidelined.",
    question: "How should Margaret address this situation from an applied psychology perspective?",
    options: [
      {
        text: "She should express gratitude and let them take full control. Relinquishing decision-making is natural.",
        isCorrect: false,
        explanation: "Complete dependency reduces self-efficacy and increases feelings of helplessness, which is a major driver of depression in older adults."
      },
      {
        text: "She should advocate for her autonomy. Keeping control of daily tasks maintains cognitive health and self-esteem.",
        isCorrect: true,
        explanation: "Correct! This is 'paternalistic ageism.' Maintaining independence in decision-making and daily operations directly boosts self-efficacy, preserving dignity and emotional resilience."
      }
    ]
  }
];

export default function AgeismView({ onBack }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const currentScenario = SCENARIOS[currentIdx];

  const handleSelectOption = (idx) => {
    if (showExplanation) return; // lock selection once submitted
    setSelectedOpt(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOpt === null) return alert("Please select an answer first!");
    
    if (currentScenario.options[selectedOpt].isCorrect) {
      setScore(prev => prev + 1);
    }
    setShowExplanation(true);
  };

  const handleNext = () => {
    setShowExplanation(false);
    setSelectedOpt(null);
    if (currentIdx < SCENARIOS.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizFinished(false);
    setShowExplanation(false);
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
          <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">Ageism Awareness Simulator</h1>
          <p className="text-xl text-slate-650 mt-2 text-slate-600">
            Challenge stereotypes, explore the science of ageism, and understand cognitive neuroplasticity.
          </p>
        </header>

        {!quizFinished ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6 animate-message">
            
            {/* Topic & Scene */}
            <div className="border-b border-slate-100 pb-4">
              <span className="bg-indigo-50 border border-indigo-100 text-indigo-800 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg">
                Scenario {currentScenario.id} of {SCENARIOS.length}
              </span>
              <h2 className="text-2xl font-bold text-indigo-950 mt-4.5 tracking-tight">{currentScenario.title}</h2>
            </div>

            {/* Situation Description */}
            <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-slate-200/10 rounded-full blur-2xl"></div>
              <p className="text-lg md:text-xl text-slate-700 italic leading-relaxed font-medium">
                "{currentScenario.situation}"
              </p>
            </div>

            {/* Question */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-indigo-950 tracking-tight">{currentScenario.question}</h3>
              
              <div className="grid grid-cols-1 gap-4">
                {currentScenario.options.map((opt, idx) => {
                  let buttonStyle = 'border-slate-200 hover:border-slate-350 text-slate-700 bg-white hover:bg-slate-50/20';
                  
                  if (selectedOpt === idx) {
                    buttonStyle = 'border-indigo-650 bg-indigo-50/50 text-indigo-950 shadow-sm border-indigo-650';
                  }
                  
                  if (showExplanation) {
                    if (opt.isCorrect) {
                      buttonStyle = 'border-emerald-600 bg-emerald-50/50 text-emerald-950';
                    } else if (selectedOpt === idx) {
                      buttonStyle = 'border-red-650 bg-red-50/50 text-red-950 border-red-600';
                    } else {
                      buttonStyle = 'border-slate-200 text-slate-400 bg-slate-50/20 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={showExplanation}
                      onClick={() => handleSelectOption(idx)}
                      className={`py-5 px-6 text-lg text-left rounded-2xl border-2 transition-all font-semibold leading-relaxed flex items-start gap-4 cursor-pointer active:scale-[0.99] ${buttonStyle}`}
                    >
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 border mt-0.5 ${
                        selectedOpt === idx 
                          ? 'bg-indigo-600 border-indigo-700 text-white' 
                          : 'bg-slate-100 border-slate-200 text-slate-550 text-slate-600'
                      }`}>
                        {idx === 0 ? 'A' : 'B'}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Explanation box */}
            {showExplanation && (
              <div className={`p-6 rounded-2xl border-2 leading-relaxed space-y-2 animate-message ${
                currentScenario.options[selectedOpt].isCorrect 
                  ? 'bg-emerald-50/60 border-emerald-250 text-emerald-950 border-emerald-200' 
                  : 'bg-red-50/60 border-red-250 text-red-950 border-red-200'
              }`}>
                <h4 className="text-[17px] font-bold">
                  {currentScenario.options[selectedOpt].isCorrect 
                    ? '🎉 Correct Response!' 
                    : '❌ Clinical Stereotype Triggered'}
                </h4>
                <p className="text-[16px] text-slate-700 leading-relaxed font-semibold">
                  {currentScenario.options[selectedOpt].explanation}
                </p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              {!showExplanation ? (
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  className="px-8 py-4 bg-indigo-650 hover:bg-indigo-705 active:scale-[0.98] text-white text-lg font-bold rounded-2xl shadow-md transition-all cursor-pointer bg-indigo-650 bg-indigo-600 border border-indigo-700/20"
                >
                  Submit Answer 📋
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-lg font-bold rounded-2xl shadow-md transition-all cursor-pointer border border-emerald-700/20"
                >
                  {currentIdx === SCENARIOS.length - 1 ? "Finish Quiz ➡️" : "Next Scenario ➡️"}
                </button>
              )}
            </div>

          </div>
        ) : (
          /* QUIZ COMPLETE VIEW */
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center space-y-8 animate-message">
            <div className="text-6xl animate-bounce">🎓</div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Simulator Completed!</h2>
            
            <div className="text-2xl font-bold text-slate-600 flex items-center justify-center gap-2">
              You answered 
              <span className="text-indigo-650 text-4xl font-black bg-indigo-50 border border-indigo-150 px-4 py-2 rounded-2xl text-indigo-600">
                {score}
              </span> 
              correctly out of {SCENARIOS.length}
            </div>

            <div className="max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-6 text-left text-slate-700 text-base leading-relaxed space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>
              <h3 className="font-bold text-indigo-900 border-b border-slate-200 pb-2 flex items-center gap-1.5">
                <span>🧠</span> Applied Psychology Key Takeaway
              </h3>
              <p className="text-slate-600">
                Challenging ageism is an upstream defense against loneliness. When we internalize the stereotype that we are "too old" or "helpless," our self-efficacy drops, leading to withdrawal and loneliness.
              </p>
              <p className="text-slate-600">
                By asserting autonomy and maintaining high cognitive challenges (like skill acquisition), seniors sustain active mental wellness and positive mood trajectories.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="py-4.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-lg rounded-2xl shadow-md transition-all flex-1 cursor-pointer"
              >
                🔄 Try Again
              </button>
              <button
                type="button"
                onClick={onBack}
                className="py-4.5 bg-white border border-slate-350 hover:bg-slate-50 active:scale-[0.98] text-slate-750 font-bold text-lg rounded-2xl transition-all flex-1 cursor-pointer border-slate-300 text-slate-700"
              >
                Exit to Home
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
