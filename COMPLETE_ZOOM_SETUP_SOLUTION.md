# Complete Zoom Setup Solution - API + SDK Approach

## 🎯 **The Root Problem**

The Meeting SDK is designed to join **existing meetings**, not create them. We need to use **Zoom API** to create real meetings first, then use **Meeting SDK** to join them.

## 🔧 **Complete Solution Architecture**

### **1. Zoom API (Backend) - Creates Real Meetings**
- Uses Server-to-Server OAuth
- Creates actual Zoom meetings
- Returns real meeting IDs and passwords

### **2. Meeting SDK (Frontend) - Joins Meetings**
- Uses JWT signatures
- Joins existing meetings created via API
- Handles host vs participant roles

## 📋 **Required Credentials**

You need **TWO sets of credentials**:

### **1. Zoom API Credentials (for creating meetings)**
```env
ZOOM_API_KEY=your_api_key_here
ZOOM_API_SECRET=your_api_secret_here
ZOOM_ACCOUNT_ID=your_account_id_here
```

### **2. Meeting SDK Credentials (for joining meetings)**
```env
ZOOM_SDK_KEY=your_sdk_key_here
ZOOM_SDK_SECRET=your_sdk_secret_here
```

## 🚀 **Step-by-Step Setup**

### **Step 1: Create Zoom Apps**

#### **1.1 Create Server-to-Server OAuth App**
1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Click "Develop" → "Build App"
3. Choose "Server-to-Server OAuth"
4. Fill in app details
5. **Get credentials**: API Key, API Secret, Account ID

#### **1.2 Create Meeting SDK App**
1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Click "Develop" → "Build App"
3. Choose "Meeting SDK"
4. Fill in app details
5. **Get credentials**: SDK Key, SDK Secret

### **Step 2: Configure Environment Variables**

#### **Backend (.env)**
```env
# Zoom API Configuration (for creating meetings)
ZOOM_API_KEY=your_api_key_here
ZOOM_API_SECRET=your_api_secret_here
ZOOM_ACCOUNT_ID=your_account_id_here

# Zoom SDK Configuration (for joining meetings)
ZOOM_SDK_KEY=your_sdk_key_here
ZOOM_SDK_SECRET=your_sdk_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### **Step 3: Backend Implementation**

#### **Meeting Creation (server.js)**
```javascript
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
```

#### **Access Token Generation**
```javascript
async function getZoomAccessToken() {
  try {
    const apiKey = process.env.ZOOM_API_KEY;
    const apiSecret = process.env.ZOOM_API_SECRET;
    const accountId = process.env.ZOOM_ACCOUNT_ID;
    
    if (!apiKey || !apiSecret || !accountId) {
      throw new Error('Missing Zoom API credentials');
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
```

### **Step 4: Frontend Implementation**

#### **Meeting Joining (ZoomMeeting.jsx)**
```javascript
const initializeZoomSDK = async (signatureData) => {
  try {
    // Initialize SDK
    await ZoomMtgEmbedded.init(config);

    // Validate meeting number
    const meetingNumber = signatureData.meetingNumber.toString();
    if (meetingNumber.length > 12) {
      throw new Error(`Meeting number too long: ${meetingNumber.length} characters`);
    }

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
        // Handle specific error codes
        let errorMessage = 'Failed to join meeting. ';
        
        if (event.errorCode === 4003) {
          errorMessage += 'Meeting number is too long.';
        } else if (event.errorCode === 3707) {
          errorMessage += 'Meeting not found. Please check the meeting ID.';
        } else if (event.errorCode === 1001) {
          errorMessage += 'Invalid SDK credentials.';
        } else if (event.errorCode === 1002) {
          errorMessage += 'Invalid signature.';
        } else if (event.errorMessage) {
          errorMessage += event.errorMessage;
        } else {
          errorMessage += 'Please check your connection and try again.';
        }
        
        setError(errorMessage);
        setLoading(false);
      }
    };

    // Different methods for host vs participant
    if (userInfo.role === 'host') {
      // Host joins the meeting they created
      console.log('Host: Calling ZoomMtgEmbedded.join...');
      await ZoomMtgEmbedded.join(joinConfig);
    } else {
      // Participant joins existing meeting
      console.log('Participant: Calling ZoomMtgEmbedded.join...');
      await ZoomMtgEmbedded.join(joinConfig);
    }

  } catch (error) {
    console.error('Error in Zoom SDK:', error);
    setError('Failed to initialize Zoom meeting. Please refresh and try again.');
    setLoading(false);
  }
};
```

## 🧪 **Testing Flow**

### **1. Setup**
```bash
# Backend
cd backend
npm install
cp env.example .env
# Edit .env with your credentials
npm run dev

# Frontend
cd frontend
npm install
cp env.example .env
# Edit .env with backend URL
npm run dev
```

### **2. Test Scenarios**

#### **Scenario 1: Host Creates and Joins**
1. **Open browser tab 1**: Create meeting as Host
2. **Backend**: Creates real Zoom meeting via API
3. **Host joins**: Should join successfully
4. **Console**: Should show "Successfully joined meeting"

#### **Scenario 2: Participant Joins**
1. **Open browser tab 2**: Join as Participant with meeting ID
2. **Backend**: Generates signature for participant
3. **Participant joins**: Should join existing meeting
4. **Both users**: Should see each other's video/audio

## 🎯 **Expected Results**

### **Successful Console Output**
```
Created REAL Zoom meeting with ID: 123456789
Meeting password: abc123
Generated signature for role: 1 (host)
Host: Calling ZoomMtgEmbedded.join...
Successfully joined meeting

Generated signature for role: 0 (participant)
Participant: Calling ZoomMtgEmbedded.join...
Successfully joined meeting
```

### **Meeting Details**
- **Real meeting ID**: 9-11 digits from Zoom API
- **Meeting password**: Generated by Zoom (if required)
- **Join URL**: `https://zoom.us/j/123456789`
- **Meeting exists**: In Zoom's system, not just locally

## 🔍 **Troubleshooting**

### **Common Issues**

1. **"Meeting not found" (Error 3707)**
   - **Cause**: Meeting doesn't exist in Zoom
   - **Solution**: Use Zoom API to create real meetings

2. **"Invalid SDK credentials" (Error 1001)**
   - **Cause**: Wrong SDK credentials
   - **Solution**: Check ZOOM_SDK_KEY and ZOOM_SDK_SECRET

3. **"Invalid signature" (Error 1002)**
   - **Cause**: Wrong signature generation
   - **Solution**: Check JWT payload and secret

4. **"Meeting number too long" (Error 4003)**
   - **Cause**: Meeting ID > 12 characters
   - **Solution**: Use real Zoom meeting IDs (9-11 digits)

## 🎉 **Final Result**

With this implementation:
- ✅ **Real meetings** created via Zoom API
- ✅ **Valid meeting IDs** from Zoom system
- ✅ **Proper passwords** handled automatically
- ✅ **Host and participant** roles work correctly
- ✅ **Both users** can see each other's video/audio
- ✅ **No more "meeting not found" errors**

The key insight is that **Meeting SDK requires existing meetings**, so we must use **Zoom API to create them first**!
