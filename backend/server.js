const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Meeting SDK doesn't require OAuth tokens for signature generation

/**
 * Create a Zoom meeting using Zoom API (Server-to-Server OAuth)
 * This creates a REAL meeting that can be joined via Meeting SDK
 */
async function createMeeting(topic = 'Video Call Meeting', duration = 60) {
  try {
    // Get access token for Zoom API
    const accessToken = await getZoomAccessToken();
    
    // Create meeting via Zoom API
    const meetingData = {
      topic: topic,
      type: 2, // Scheduled meeting
      start_time: new Date().toISOString(),
      duration: duration,
      settings: {
        host_video: true,
        participant_video: true,
        join_before_host: true,
        mute_upon_entry: false,
        waiting_room: false,
        audio: 'both',
        auto_recording: 'none'
      }
    };

    const response = await axios.post('https://api.zoom.us/v2/users/me/meetings', meetingData, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    const meeting = {
      id: response.data.id.toString(),
      topic: response.data.topic,
      join_url: response.data.join_url,
      start_time: response.data.start_time,
      duration: response.data.duration,
      type: response.data.type,
      password: response.data.password || '',
      settings: response.data.settings
    };

    console.log('Created REAL Zoom meeting with ID:', meeting.id);
    console.log('Meeting password:', meeting.password);
    return meeting;
  } catch (error) {
    console.error('Error creating meeting:', error.message);
    throw error;
  }
}

/**
 * Get Zoom API access token using Server-to-Server OAuth
 */
async function getZoomAccessToken() {
  try {
    const apiKey = process.env.ZOOM_API_KEY;
    const apiSecret = process.env.ZOOM_API_SECRET;
    const accountId = process.env.ZOOM_ACCOUNT_ID;
    
    if (!apiKey || !apiSecret || !accountId) {
      throw new Error('Missing Zoom API credentials. Please set ZOOM_API_KEY, ZOOM_API_SECRET, and ZOOM_ACCOUNT_ID in your .env file');
    }

    const token = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
    
    const response = await axios.post('https://zoom.us/oauth/token', 
      `grant_type=account_credentials&account_id=${accountId}`,
      {
        headers: {
          'Authorization': `Basic ${token}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    return response.data.access_token;
  } catch (error) {
    console.error('Error getting Zoom access token:', error.message);
    throw error;
  }
}

/**
 * Generate JWT signature for Meeting SDK (based on official Zoom sample)
 */
function generateSignature(meetingNumber, role = 0) {
  try {
    const sdkKey = process.env.ZOOM_SDK_KEY;
    const sdkSecret = process.env.ZOOM_SDK_SECRET;
    
    if (!sdkKey || !sdkSecret) {
      throw new Error('Missing Zoom SDK credentials for signature generation');
    }

    // Ensure meeting number is string and valid length
    const meetingId = meetingNumber.toString();
    if (meetingId.length > 12) {
      throw new Error(`Meeting number too long: ${meetingId.length} characters (max 12)`);
    }

    const iat = Math.round(new Date().getTime() / 1000) - 30;
    const exp = iat + 60 * 60 * 2; // 2 hours

    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };

    const payload = {
      iss: sdkKey,
      exp: exp,
      iat: iat,
      aud: 'zoom',
      appKey: sdkKey,
      tokenExp: exp,
      alg: 'HS256'
    };

    // Add meeting-specific data if provided
    if (meetingId && role !== undefined) {
      payload.mn = meetingId;
      payload.role = role;
    }

    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto.createHmac('sha256', sdkSecret)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest('base64url');

    const jwt = `${encodedHeader}.${encodedPayload}.${signature}`;

    console.log('Generated signature for meeting:', meetingId, 'Role:', role, 'Length:', meetingId.length);

    return {
      signature: jwt,
      sdkKey: sdkKey,
      meetingNumber: meetingId,
      role: role,
      timestamp: iat
    };
  } catch (error) {
    console.error('Error generating signature:', error.message);
    throw error;
  }
}

// Routes

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * Create a new meeting
 */
app.post('/api/create-meeting', async (req, res) => {
  try {
    const { topic, duration } = req.body;
    const meeting = await createMeeting(topic, duration);
    
    res.json({
      success: true,
      meeting: {
        id: meeting.id,
        join_url: meeting.join_url,
        topic: meeting.topic,
        start_time: meeting.start_time,
        duration: meeting.duration
      }
    });
  } catch (error) {
    console.error('Error in create-meeting endpoint:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create meeting'
    });
  }
});

/**
 * Generate signature for Meeting SDK
 */
app.post('/api/generate-signature', (req, res) => {
  try {
    const { meetingNumber, role } = req.body;
    
    if (!meetingNumber) {
      return res.status(400).json({
        success: false,
        error: 'Meeting number is required'
      });
    }

    // Ensure role is valid (0 = participant, 1 = host)
    const validRole = role === 1 ? 1 : 0;
    
    const signatureData = generateSignature(meetingNumber, validRole);
    
    console.log(`Generated signature for role: ${validRole} (${validRole === 1 ? 'host' : 'participant'})`);
    
    res.json({
      success: true,
      signature: signatureData
    });
  } catch (error) {
    console.error('Error in generate-signature endpoint:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate signature'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
