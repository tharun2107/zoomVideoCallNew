import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';

// Simple approach - try to import Zoom SDK
let ZoomMtgEmbedded = null;

// Load Zoom SDK
const loadZoomSDK = async () => {
  try {
    console.log('Attempting to load Zoom SDK...');
    
    // Try different import methods
    const sdk = await import('@zoom/meetingsdk');
    console.log('Raw SDK import:', sdk);
    
    // The SDK exports ZoomMtg, not ZoomMtgEmbedded
    if (sdk.ZoomMtg) {
      ZoomMtgEmbedded = sdk.ZoomMtg;
      console.log('Using ZoomMtg export:', ZoomMtgEmbedded);
    } else if (sdk.default && sdk.default.ZoomMtg) {
      ZoomMtgEmbedded = sdk.default.ZoomMtg;
      console.log('Using default.ZoomMtg export:', ZoomMtgEmbedded);
    } else {
      ZoomMtgEmbedded = sdk;
      console.log('Using direct export:', ZoomMtgEmbedded);
    }
    
    console.log('Final ZoomMtgEmbedded:', ZoomMtgEmbedded);
    console.log('Available methods:', ZoomMtgEmbedded ? Object.keys(ZoomMtgEmbedded) : 'undefined');
    
    return ZoomMtgEmbedded;
  } catch (error) {
    console.error('Failed to load Zoom SDK:', error);
    throw new Error(`Failed to load Zoom Meeting SDK: ${error.message}`);
  }
};

const ZoomMeeting = ({ meetingData, userInfo, onBack }) => {
  const zoomContainerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('Initializing...');
  const [signature, setSignature] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  useEffect(() => {
    initializeMeeting();
    return () => {
      // Cleanup on unmount
      if (ZoomMtgEmbedded) {
        try {
          ZoomMtgEmbedded.leave();
        } catch (e) {
          console.log('Error during cleanup:', e);
        }
      }
    };
  }, []);

  const initializeMeeting = async () => {
    try {
      setStatus('Loading Zoom SDK...');
      
      // Load Zoom SDK first
      await loadZoomSDK();
      
      setStatus('Getting meeting signature...');
      
      // Get signature from backend
      const response = await axios.post(`${API_BASE_URL}/api/generate-signature`, {
        meetingNumber: meetingData.id,
        role: userInfo.role === 'host' ? 1 : 0
      });

      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to get meeting signature');
      }

      setSignature(response.data.signature);
      setStatus('Initializing Zoom meeting...');

      // Initialize Zoom Meeting SDK
      await initializeZoomSDK(response.data.signature);
      
    } catch (error) {
      console.error('Error initializing meeting:', error);
      setError(error.message || 'Failed to initialize meeting');
      setLoading(false);
    }
  };

  const initializeZoomSDK = async (signatureData) => {
    try {
      console.log('Initializing Zoom SDK with signature:', signatureData);
      
      // Check if we have the SDK loaded
      if (!ZoomMtgEmbedded) {
        throw new Error('Zoom SDK not loaded');
      }

      console.log('ZoomMtgEmbedded methods:', Object.keys(ZoomMtgEmbedded));

      // Configure Zoom SDK (based on official sample)
      const config = {
        leaveOnPageUnload: true,
        patchJsMedia: true,
        success: (event) => {
          console.log('Zoom SDK initialized successfully');
          setStatus('Meeting initialized successfully');
          setLoading(false);
        },
        error: (event) => {
          console.error('Zoom SDK initialization error:', event);
          setError('Failed to initialize Zoom meeting. Please check your camera and microphone permissions.');
          setLoading(false);
        }
      };

      // Initialize the SDK
      if (ZoomMtgEmbedded.init) {
        console.log('Calling ZoomMtgEmbedded.init...');
        await ZoomMtgEmbedded.init(config);
      } else {
        throw new Error('ZoomMtgEmbedded.init is not available');
      }

      // For Meeting SDK, we need to use joinTest for instant meetings
      // This creates a meeting on-the-fly when the first person joins
      const meetingNumber = signatureData.meetingNumber.toString();
      
      // Validate meeting number length
      if (meetingNumber.length > 12) {
        throw new Error(`Meeting number too long: ${meetingNumber.length} characters (max 12)`);
      }
      
      console.log('Joining meeting with number:', meetingNumber, 'Length:', meetingNumber.length);
      
      const joinConfig = {
        signature: signatureData.signature,
        meetingNumber: meetingNumber,
        userName: userInfo.name,
        userEmail: `${userInfo.name.toLowerCase().replace(/\s+/g, '')}@example.com`,
        // Add password if meeting has one
        ...(meetingData.password && { password: meetingData.password }),
        success: (event) => {
          console.log('Successfully joined meeting');
          setStatus('Successfully joined meeting');
          setLoading(false);
        },
        error: (event) => {
          console.error('Error joining meeting:', event);
          let errorMessage = 'Failed to join meeting. ';
          
          if (event.errorCode === 4003) {
            errorMessage += 'Meeting number is too long.';
          } else if (event.errorCode === 3707) {
            errorMessage += 'Meeting not found. Please check the meeting ID and try again.';
          } else if (event.errorCode === 1001) {
            errorMessage += 'Invalid SDK credentials. Please check your configuration.';
          } else if (event.errorCode === 1002) {
            errorMessage += 'Invalid signature. Please try again.';
          } else if (event.errorMessage) {
            errorMessage += event.errorMessage;
          } else {
            errorMessage += 'Please check your internet connection and try again.';
          }
          
          setError(errorMessage);
          setLoading(false);
        }
      };

      // For Meeting SDK, we need to handle host and participant differently
      // Host should use join() to create the meeting
      // Participant should use joinTest() to join existing meeting
      if (userInfo.role === 'host') {
        // Host creates the meeting using join()
        if (ZoomMtgEmbedded.join) {
          console.log('Host: Calling ZoomMtgEmbedded.join to create meeting...');
          await ZoomMtgEmbedded.join(joinConfig);
        } else {
          throw new Error('ZoomMtgEmbedded.join is not available');
        }
      } else {
        // Participant joins existing meeting using joinTest()
        if (ZoomMtgEmbedded.joinTest) {
          console.log('Participant: Calling ZoomMtgEmbedded.joinTest to join meeting...');
          await ZoomMtgEmbedded.joinTest(joinConfig);
        } else if (ZoomMtgEmbedded.join) {
          console.log('Participant: Fallback to ZoomMtgEmbedded.join...');
          await ZoomMtgEmbedded.join(joinConfig);
        } else {
          throw new Error('Neither joinTest nor join is available');
        }
      }

    } catch (error) {
      console.error('Error in Zoom SDK:', error);
      setError('Failed to initialize Zoom meeting. Please refresh and try again.');
      setLoading(false);
    }
  };

  const handleLeaveMeeting = () => {
    try {
      if (ZoomMtgEmbedded && ZoomMtgEmbedded.leave) {
        ZoomMtgEmbedded.leave();
      }
    } catch (error) {
      console.error('Error leaving meeting:', error);
    }
    onBack();
  };

  if (error) {
    return (
      <div className="container">
        <div className="status-message status-error">
          <h3>❌ Meeting Error</h3>
          <p>{error}</p>
          <div style={{ marginTop: '1rem' }}>
            <button className="button" onClick={handleLeaveMeeting}>
              ← Back to Home
            </button>
            <button 
              className="button button-secondary" 
              onClick={() => window.location.reload()}
              style={{ marginLeft: '0.5rem' }}
            >
              🔄 Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 className="title">🎥 {meetingData.topic || 'Video Meeting'}</h2>
        <button 
          className="button button-secondary" 
          onClick={handleLeaveMeeting}
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          ← Leave Meeting
        </button>
      </div>

      {loading && (
        <div className="loading">
          {status}
        </div>
      )}

      <div className="zoom-container" ref={zoomContainerRef}>
        {/* Zoom meeting will be embedded here */}
      </div>

      <div style={{ marginTop: '1rem', textAlign: 'center', color: '#666' }}>
        <p>Make sure to allow camera and microphone permissions when prompted.</p>
        <p>If you're having trouble, try refreshing the page.</p>
      </div>
    </div>
  );
};

export default ZoomMeeting;
