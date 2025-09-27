# Zoom Video Call Backend

Express.js backend for Zoom MERN video call application with Server-to-Server OAuth and Meeting SDK integration.

## Features

- Server-to-Server OAuth authentication with Zoom
- Create Zoom meetings via API
- Generate JWT signatures for Meeting SDK
- CORS enabled for frontend integration
- Error handling and logging

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Variables

Copy `env.example` to `.env` and fill in your Zoom API credentials:

```bash
cp env.example .env
```

Required environment variables:

```env
# Zoom SDK Configuration
ZOOM_SDK_KEY=your_zoom_sdk_key_here
ZOOM_SDK_SECRET=your_zoom_sdk_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 3. Zoom Marketplace Setup

1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Create a new app and select **"Meeting SDK"**
3. Fill in the required information
4. Add the following scopes:
   - `meeting:write:admin`
   - `meeting:read:admin`
   - `user:read:admin`
5. Copy the **SDK Key** and **SDK Secret** to your `.env` file
   - These are found in the "App Credentials" section of your Meeting SDK app

### 4. Run the Server

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## API Endpoints

### Health Check
- **GET** `/api/health` - Server health status

### Create Meeting
- **POST** `/api/create-meeting`
- **Body**: `{ "topic": "Meeting Title", "duration": 60 }`
- **Response**: Meeting details with join URL

### Generate Signature
- **POST** `/api/generate-signature`
- **Body**: `{ "meetingNumber": "123456789", "role": 0 }`
- **Response**: JWT signature for Meeting SDK

## Error Handling

The server includes comprehensive error handling for:
- Missing environment variables
- Zoom API authentication failures
- Meeting creation errors
- Signature generation failures

## Security Notes

- Never expose API secrets in client-side code
- All sensitive operations are handled server-side
- CORS is configured for specific frontend origins
- Access tokens are cached and refreshed automatically

## Deployment

### Railway/Render Deployment

1. Connect your repository to Railway or Render
2. Set environment variables in the deployment platform
3. Deploy the backend
4. Update `FRONTEND_URL` to your production frontend URL

### Environment Variables for Production

```env
ZOOM_API_KEY=your_production_api_key
ZOOM_API_SECRET=your_production_api_secret
ZOOM_ACCOUNT_ID=your_production_account_id
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```
