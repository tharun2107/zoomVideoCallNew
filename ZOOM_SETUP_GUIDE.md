# Zoom Meeting SDK Setup Guide

This guide will help you set up the correct Zoom app configuration for the video call application.

## 🔧 **IMPORTANT: App Type Change Required**

The application has been updated to use **Meeting SDK** instead of Server-to-Server OAuth. This is the correct approach for video calling applications.

## 📋 **Step-by-Step Setup**

### 1. Create Meeting SDK App

1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Click **"Develop"** → **"Build App"**
3. Select **"Meeting SDK"** (NOT Server-to-Server OAuth)
4. Fill in the required information:
   - **App Name**: Your app name
   - **Short Description**: Brief description
   - **Company Name**: Your company name
   - **Developer Contact**: Your email

### 2. Configure App Settings

#### Basic Information
- **App Name**: Your chosen name
- **Short Description**: Brief description of your app
- **Long Description**: Detailed description
- **Company Name**: Your company name
- **Developer Contact**: Your contact email

#### App Credentials
After creating the app, you'll get:
- **SDK Key** (Client ID)
- **SDK Secret** (Client Secret)

### 3. Add Required Scopes

In your Meeting SDK app settings, add these scopes:

**Meeting Scopes:**
- `meeting:write:admin`
- `meeting:read:admin`

**User Scopes:**
- `user:read:admin`

### 4. Configure Environment Variables

Update your `.env` file with the new credentials:

```env
# Zoom SDK Configuration (from Meeting SDK app)
ZOOM_SDK_KEY=your_sdk_key_here
ZOOM_SDK_SECRET=your_sdk_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 5. Update Allowed Origins (Production)

When deploying to production, update your Zoom app settings:

1. Go to your Meeting SDK app in Zoom Marketplace
2. Navigate to **"Scopes"** tab
3. Add your production domains to **"Allowed Origins"**:
   - `https://your-frontend-domain.com`
   - `https://your-backend-domain.com`

## 🔄 **Migration from Server-to-Server OAuth**

If you previously set up a Server-to-Server OAuth app:

1. **Create a new Meeting SDK app** (don't modify the existing one)
2. **Update your environment variables** to use the new SDK credentials
3. **Test the application** with the new credentials

## ✅ **Verification Steps**

### Test OAuth Token Generation

```bash
curl -X POST https://zoom.us/oauth/token \
  -H "Authorization: Basic $(echo -n 'YOUR_SDK_KEY:YOUR_SDK_SECRET' | base64)" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials"
```

Expected response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

### Test Meeting Creation

```bash
curl -X POST http://localhost:5000/api/create-meeting \
  -H "Content-Type: application/json" \
  -d '{"topic": "Test Meeting", "duration": 60}'
```

## 🐛 **Troubleshooting**

### Common Issues

1. **"unsupported_grant_type" Error**
   - ✅ **Solution**: Use Meeting SDK app, not Server-to-Server OAuth
   - ✅ **Solution**: Use `grant_type=client_credentials`

2. **"Invalid credentials" Error**
   - ✅ **Solution**: Verify SDK Key and SDK Secret are correct
   - ✅ **Solution**: Ensure no extra spaces in environment variables

3. **"Insufficient scopes" Error**
   - ✅ **Solution**: Add required scopes in Zoom app settings
   - ✅ **Solution**: Ensure app is published/activated

### Debug Steps

1. **Check Environment Variables**:
   ```bash
   echo $ZOOM_SDK_KEY
   echo $ZOOM_SDK_SECRET
   ```

2. **Test OAuth Token**:
   ```bash
   # Test token generation
   curl -X POST https://zoom.us/oauth/token \
     -H "Authorization: Basic $(echo -n 'YOUR_SDK_KEY:YOUR_SDK_SECRET' | base64)" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "grant_type=client_credentials"
   ```

3. **Check App Status**:
   - Ensure your Meeting SDK app is **Published** or **Activated**
   - Verify all required scopes are added

## 📚 **Additional Resources**

- [Zoom Meeting SDK Documentation](https://developers.zoom.us/docs/meeting-sdk/)
- [Zoom OAuth Documentation](https://developers.zoom.us/docs/next/guides/auth/oauth/)
- [Zoom API Reference](https://developers.zoom.us/docs/api-reference/)

## 🆘 **Support**

If you continue to experience issues:

1. **Check Zoom Developer Forum**: [devforum.zoom.us](https://devforum.zoom.us/)
2. **Review Zoom Documentation**: [developers.zoom.us](https://developers.zoom.us/)
3. **Create an issue** in this repository

---

**Note**: This setup guide assumes you're using the updated codebase with Meeting SDK integration. Make sure you've pulled the latest changes before following this guide.
