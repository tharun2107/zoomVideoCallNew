import React, { useState } from 'react';
import CreateJoin from './components/CreateJoin';
import ZoomMeeting from './components/ZoomMeeting';

function App() {
  const [currentView, setCurrentView] = useState('create-join');
  const [meetingData, setMeetingData] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  const handleMeetingCreated = (meeting, user) => {
    setMeetingData(meeting);
    setUserInfo(user);
    setCurrentView('meeting');
  };

  const handleJoinMeeting = (meeting, user) => {
    setMeetingData(meeting);
    setUserInfo(user);
    setCurrentView('meeting');
  };

  const handleBackToHome = () => {
    setCurrentView('create-join');
    setMeetingData(null);
    setUserInfo(null);
  };

  return (
    <div className="App">
      {currentView === 'create-join' && (
        <CreateJoin 
          onMeetingCreated={handleMeetingCreated}
          onJoinMeeting={handleJoinMeeting}
        />
      )}
      
      {currentView === 'meeting' && meetingData && userInfo && (
        <ZoomMeeting 
          meetingData={meetingData}
          userInfo={userInfo}
          onBack={handleBackToHome}
        />
      )}
    </div>
  );
}

export default App;
