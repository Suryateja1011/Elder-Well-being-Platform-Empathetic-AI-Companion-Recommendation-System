import { useState } from 'react';
import Homepage from './components/Homepage';
import JournalView from './components/JournalView';
import ChatView from './components/ChatView';
import AssessmentView from './components/AssessmentView';
import AgeismView from './components/AgeismView';
import RecommendationsView from './components/RecommendationsView';
import TrendsView from './components/TrendsView';
import CalendarView from './components/CalendarView';

function App() {
  const [currentScreen, setCurrentScreen] = useState('home');

  return (
    <div className="bg-slate-50 min-h-screen">
      {currentScreen === 'home' && (
        <Homepage 
          onOpenJournal={() => setCurrentScreen('journal')} 
          onOpenChat={() => setCurrentScreen('chat')}
          onOpenAssessment={() => setCurrentScreen('assessment')}
          onOpenAgeism={() => setCurrentScreen('ageism')}
          onOpenRecommendations={() => setCurrentScreen('recommendations')}
          onOpenTrends={() => setCurrentScreen('trends')}
          onOpenCalendar={() => setCurrentScreen('calendar')}
        />
      )}
      
      {currentScreen === 'journal' && (
        <JournalView onBack={() => setCurrentScreen('home')} />
      )}

      {currentScreen === 'chat' && (
        <ChatView onBack={() => setCurrentScreen('home')} />
      )}

      {currentScreen === 'assessment' && (
        <AssessmentView 
          onBack={() => setCurrentScreen('home')} 
          onOpenRecommendations={() => setCurrentScreen('recommendations')}
        />
      )}

      {currentScreen === 'ageism' && (
        <AgeismView onBack={() => setCurrentScreen('home')} />
      )}

      {currentScreen === 'recommendations' && (
        <RecommendationsView onBack={() => setCurrentScreen('home')} />
      )}

      {currentScreen === 'trends' && (
        <TrendsView onBack={() => setCurrentScreen('home')} />
      )}

      {currentScreen === 'calendar' && (
        <CalendarView onBack={() => setCurrentScreen('home')} />
      )}
    </div>
  );
}

export default App;