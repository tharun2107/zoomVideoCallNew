import React, { useState } from 'react';
import axios from 'axios';

const CreateJoin = ({ onMeetingCreated, onJoinMeeting }) => {
  const [role, setRole] = useState('host');
  const [meetingTopic, setMeetingTopic] = useState('');
  const [meetingId, setMeetingId] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [createdMeeting, setCreatedMeeting] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const handleCreateMeeting = async () => {
    if (!meetingTopic.trim() || !userName.trim()) {
      setStatus({ type: 'error', message: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/create-meeting`, {
        topic: meetingTopic,
        duration: 60
      });

      if (response.data.success) {
        const meeting = response.data.meeting;
        setCreatedMeeting(meeting);
        setStatus({ 
          type: 'success', 
          message: 'Meeting created successfully! Share the link below.' 
        });
      } else {
        setStatus({ type: 'error', message: response.data.error || 'Failed to create meeting' });
      }
    } catch (error) {
      console.error('Error creating meeting:', error);
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.error || 'Failed to create meeting. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinMeeting = async () => {
    if (!meetingId.trim() || !userName.trim()) {
      setStatus({ type: 'error', message: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/generate-signature`, {
        meetingNumber: meetingId,
        role: 0 // Participant role
      });

      if (response.data.success) {
        const meeting = {
          id: meetingId,
          join_url: `https://zoom.us/j/${meetingId}`,
          topic: 'Meeting',
          signature: response.data.signature
        };
        
        onJoinMeeting(meeting, { name: userName, role: 'participant' });
      } else {
        setStatus({ type: 'error', message: response.data.error || 'Failed to join meeting' });
      }
    } catch (error) {
      console.error('Error joining meeting:', error);
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.error || 'Failed to join meeting. Please check the meeting ID.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setStatus({ type: 'success', message: 'Link copied to clipboard!' });
    }).catch(() => {
      setStatus({ type: 'error', message: 'Failed to copy link' });
    });
  };

  const startMeeting = () => {
    if (createdMeeting) {
      onMeetingCreated(createdMeeting, { name: userName, role: 'host' });
    }
  };

  return (
    <div className="container">
      <h1 className="title">🎥 Zoom Video Call</h1>
      <p className="subtitle">Create or join a video meeting</p>

      {/* Role Selection */}
      <div className="role-selector">
        <div 
          className={`role-button ${role === 'host' ? 'active' : ''}`}
          onClick={() => setRole('host')}
        >
          <div className="role-icon">👑</div>
          <div className="role-title">Host</div>
          <div className="role-description">Create a meeting</div>
        </div>
        <div 
          className={`role-button ${role === 'participant' ? 'active' : ''}`}
          onClick={() => setRole('participant')}
        >
          <div className="role-icon">👤</div>
          <div className="role-title">Participant</div>
          <div className="role-description">Join a meeting</div>
        </div>
      </div>

      {/* Status Message */}
      {status && (
        <div className={`status-message status-${status.type}`}>
          {status.message}
        </div>
      )}

      {/* Host Form */}
      {role === 'host' && (
        <div>
          <div className="form-group">
            <label className="label">Your Name *</label>
            <input
              type="text"
              className="input"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">Meeting Topic *</label>
            <input
              type="text"
              className="input"
              placeholder="Enter meeting topic"
              value={meetingTopic}
              onChange={(e) => setMeetingTopic(e.target.value)}
            />
          </div>

          {!createdMeeting ? (
            <button 
              className="button" 
              onClick={handleCreateMeeting}
              disabled={loading}
            >
              {loading ? 'Creating Meeting...' : 'Create Meeting'}
            </button>
          ) : (
            <div>
              <div className="meeting-info">
                <h3>✅ Meeting Created!</h3>
                <p><strong>Meeting ID:</strong> {createdMeeting.id}</p>
                <p><strong>Topic:</strong> {createdMeeting.topic}</p>
                <p><strong>Join URL:</strong></p>
                <div style={{ 
                  background: '#f8f9fa', 
                  padding: '0.5rem', 
                  borderRadius: '4px', 
                  wordBreak: 'break-all',
                  fontSize: '0.9rem',
                  marginBottom: '0.5rem'
                }}>
                  {createdMeeting.join_url}
                </div>
                <button 
                  className="copy-button"
                  onClick={() => copyToClipboard(createdMeeting.join_url)}
                >
                  📋 Copy Link
                </button>
              </div>
              
              <button 
                className="button" 
                onClick={startMeeting}
              >
                🚀 Start Meeting
              </button>
            </div>
          )}
        </div>
      )}

      {/* Participant Form */}
      {role === 'participant' && (
        <div>
          <div className="form-group">
            <label className="label">Your Name *</label>
            <input
              type="text"
              className="input"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">Meeting ID or Join URL *</label>
            <input
              type="text"
              className="input"
              placeholder="Enter meeting ID or paste join URL"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
            />
            <small style={{ color: '#666', fontSize: '0.9rem', marginTop: '0.25rem', display: 'block' }}>
              You can enter just the meeting ID (e.g., 123456789) or the full join URL
            </small>
          </div>

          <button 
            className="button" 
            onClick={handleJoinMeeting}
            disabled={loading}
          >
            {loading ? 'Joining Meeting...' : 'Join Meeting'}
          </button>
        </div>
      )}
    </div>
  );
};

export default CreateJoin;
