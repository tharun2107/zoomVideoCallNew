# Zoom MERN Video Call Application

A full-stack MERN application for 1:1 Zoom video calls using **Zoom API + Meeting SDK**.

## 🎯 **Architecture**

This application uses a **hybrid approach**:
- **Zoom API** (Backend) - Creates real meetings
- **Meeting SDK** (Frontend) - Joins existing meetings

## ✨ **Features**

- Create and join video meetings
- Host and participant roles
- Real-time video and audio communication
- Modern React frontend with Vite
- Express.js backend with Zoom integration
- **Real Zoom meetings** (not mock data)

## 🛠 **Tech Stack**

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Video SDK**: Zoom Meeting SDK
- **Meeting API**: Zoom API (Server-to-Server OAuth)
- **Authentication**: JWT signatures

## 🚀 **Quick Start**

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- **Two sets of Zoom credentials** (see setup below)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tharunVideoCall
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env with your Zoom credentials (see setup below)
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   cp env.example .env
   # Edit .env with backend URL
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## 🔑 **Required Credentials**

You need **TWO sets of Zoom credentials**:

### **1. Zoom API Credentials (for creating meetings)**
- API Key
- API Secret  
- Account ID

### **2. Meeting SDK Credentials (for joining meetings)**
- SDK Key
- SDK Secret

## 📋 **Environment Variables**

### Backend (.env)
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

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5000
```

## 🔧 **Zoom Setup**

### **Step 1: Create Server-to-Server OAuth App**
1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Click "Develop" → "Build App"
3. Choose "Server-to-Server OAuth"
4. Fill in app details
5. **Get credentials**: API Key, API Secret, Account ID

### **Step 2: Create Meeting SDK App**
1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Click "Develop" → "Build App"
3. Choose "Meeting SDK"
4. Fill in app details
5. **Get credentials**: SDK Key, SDK Secret

### **Step 3: Add Credentials**
- Add API credentials to backend `.env`
- Add SDK credentials to backend `.env`
- Publish both apps in Zoom Marketplace

## 🎮 **Usage**

1. **Create a meeting** as a host (creates real Zoom meeting)
2. **Share the meeting ID** with participants
3. **Join the meeting** using the meeting ID
4. **Start video calling** with camera and microphone

## 📡 **API Endpoints**

- `POST /api/create-meeting` - Create a real Zoom meeting
- `POST /api/generate-signature` - Generate JWT signature for meeting access

## 🔍 **Troubleshooting**

### Common Issues

1. **"Meeting not found" error (3707)**
   - **Cause**: Meeting doesn't exist in Zoom
   - **Solution**: Use Zoom API to create real meetings

2. **"Invalid SDK credentials" error (1001)**
   - **Cause**: Wrong SDK credentials
   - **Solution**: Check ZOOM_SDK_KEY and ZOOM_SDK_SECRET

3. **"Invalid signature" error (1002)**
   - **Cause**: Wrong signature generation
   - **Solution**: Check JWT payload and secret

4. **"Meeting number too long" error (4003)**
   - **Cause**: Meeting ID > 12 characters
   - **Solution**: Use real Zoom meeting IDs (9-11 digits)

## 📁 **Project Structure**
```
tharunVideoCall/
├── backend/                    # Express.js backend
│   ├── server.js              # Main server file
│   ├── package.json           # Backend dependencies
│   └── .env                   # Backend environment variables
├── frontend/                   # React frontend
│   ├── src/                   # React source code
│   │   └── components/        # React components
│   │       └── ZoomMeeting.jsx # Main meeting component
│   ├── package.json           # Frontend dependencies
│   └── .env                   # Frontend environment variables
├── COMPLETE_ZOOM_SETUP_SOLUTION.md # Complete setup guide
└── README.md                  # This file
```

## 🧪 **Testing**

### Test Flow
1. **Host creates meeting** → Real Zoom meeting created
2. **Host joins meeting** → Should join successfully
3. **Participant joins** → Should join existing meeting
4. **Both users** → Should see each other's video/audio

### Expected Console Output
```
Created REAL Zoom meeting with ID: 123456789
Meeting password: abc123
Generated signature for role: 1 (host)
Host: Calling ZoomMtgEmbedded.join...
Successfully joined meeting
```

## 🚀 **Deployment**

### Backend Deployment (Railway/Render)
1. Connect your GitHub repository
2. Set environment variables in dashboard
3. Deploy automatically

### Frontend Deployment (Vercel/Netlify)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `frontend/dist`
4. Set environment variable: `VITE_API_BASE_URL=https://your-backend-url.com`

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 **License**

This project is licensed under the MIT License.

## 🆘 **Support**

For issues and questions:
- Check the troubleshooting section
- Review the complete setup guide
- Check Zoom API and Meeting SDK documentation
- Open an issue in the repository

## 🎯 **Key Insight**

The Meeting SDK is designed to join **existing meetings**, not create them. This application uses **Zoom API to create real meetings** first, then **Meeting SDK to join them**.

---

**Note**: This application requires HTTPS in production for camera/microphone access. Use services like Railway, Render, Vercel, or Netlify for deployment.