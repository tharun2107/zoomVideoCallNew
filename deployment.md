# Deployment Guide

This guide covers deploying the Zoom MERN Video Call application to production.

## 🚀 Quick Deployment

### Backend Deployment (Railway)

1. **Connect Repository**
   - Go to [Railway](https://railway.app/)
   - Sign in with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Choose the `backend` folder as the root directory

2. **Configure Environment Variables**
   ```
   ZOOM_SDK_KEY=your_production_sdk_key
   ZOOM_SDK_SECRET=your_production_sdk_secret
   PORT=5000
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-domain.com
   ```

3. **Deploy**
   - Railway will automatically detect Node.js and install dependencies
   - The app will be available at `https://your-app-name.railway.app`

### Frontend Deployment (Vercel)

1. **Connect Repository**
   - Go to [Vercel](https://vercel.com/)
   - Sign in with GitHub
   - Click "New Project" → Import your repository
   - Set the root directory to `frontend`

2. **Configure Build Settings**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Set Environment Variables**
   ```
   VITE_API_BASE_URL=https://your-backend-url.railway.app
   ```

4. **Deploy**
   - Vercel will automatically deploy and provide a URL

## 🔧 Alternative Deployment Options

### Backend: Render

1. **Create New Web Service**
   - Go to [Render](https://render.com/)
   - Connect your GitHub repository
   - Choose "Web Service"
   - Set root directory to `backend`

2. **Configure**
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`

3. **Environment Variables**
   - Add all required environment variables in Render dashboard

### Frontend: Netlify

1. **Connect Repository**
   - Go to [Netlify](https://netlify.com/)
   - Connect your GitHub repository
   - Set base directory to `frontend`

2. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `dist`

3. **Environment Variables**
   - Add `VITE_API_BASE_URL` in Netlify dashboard

## 🔒 Production Security Checklist

### Zoom App Configuration

1. **Update Allowed Origins**
   - Go to your Zoom app in the marketplace
   - Add your production frontend URL to "Allowed Origins"
   - Example: `https://your-app.vercel.app`

2. **Update Redirect URLs**
   - Add your production backend URL to "Redirect URLs"
   - Example: `https://your-backend.railway.app`

### Environment Variables

Ensure all production environment variables are set:

**Backend:**
```env
ZOOM_SDK_KEY=your_production_sdk_key
ZOOM_SDK_SECRET=your_production_sdk_secret
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

**Frontend:**
```env
VITE_API_BASE_URL=https://your-backend-domain.com
```

## 🧪 Production Testing

### Pre-Deployment Testing

1. **Local HTTPS Testing**
   ```bash
   # Install ngrok for HTTPS testing
   npm install -g ngrok
   
   # Start backend
   cd backend && npm run dev
   
   # In another terminal, expose backend
   ngrok http 5000
   
   # Update frontend .env with ngrok URL
   VITE_API_BASE_URL=https://your-ngrok-url.ngrok.io
   
   # Start frontend
   cd frontend && npm run dev
   ```

2. **Test Checklist**
   - [ ] Host can create meeting
   - [ ] Meeting link is generated
   - [ ] Participant can join with meeting ID
   - [ ] Participant can join with join URL
   - [ ] Camera/microphone permissions work
   - [ ] Audio/video communication works
   - [ ] Works in Chrome and Firefox
   - [ ] Mobile responsive

### Post-Deployment Testing

1. **Health Check**
   ```bash
   curl https://your-backend-url.com/api/health
   ```

2. **Create Meeting Test**
   ```bash
   curl -X POST https://your-backend-url.com/api/create-meeting \
     -H "Content-Type: application/json" \
     -d '{"topic": "Test Meeting", "duration": 60}'
   ```

## 🐛 Troubleshooting Production Issues

### Common Issues

1. **CORS Errors**
   - Check `FRONTEND_URL` in backend environment
   - Verify Zoom app allowed origins

2. **Invalid Signature Errors**
   - Verify API credentials are correct
   - Check that Zoom app has correct scopes
   - Ensure meeting number is valid

3. **Camera/Microphone Not Working**
   - Must use HTTPS in production
   - Check browser permissions
   - Verify domain is in Zoom app allowed origins

4. **Meeting Creation Fails**
   - Check Zoom account permissions
   - Verify API scopes are correct
   - Check account limits

### Debug Mode

Enable debug logging in production:

```env
NODE_ENV=development  # Temporarily for debugging
```

## 📊 Monitoring

### Backend Monitoring

1. **Health Endpoint**
   - Monitor `/api/health` endpoint
   - Set up uptime monitoring

2. **Logs**
   - Check Railway/Render logs for errors
   - Monitor Zoom API rate limits

### Frontend Monitoring

1. **Error Tracking**
   - Consider adding Sentry or similar
   - Monitor console errors

2. **Performance**
   - Monitor bundle size
   - Check Core Web Vitals

## 🔄 Updates and Maintenance

### Updating Dependencies

1. **Backend**
   ```bash
   cd backend
   npm update
   npm audit fix
   ```

2. **Frontend**
   ```bash
   cd frontend
   npm update
   npm audit fix
   ```

### Zoom API Changes

- Monitor Zoom API changelog
- Update dependencies as needed
- Test thoroughly after updates

## 📈 Scaling Considerations

### Backend Scaling

- Railway/Render auto-scaling
- Consider Redis for token caching
- Monitor API rate limits

### Frontend Scaling

- CDN for static assets
- Consider server-side rendering for SEO
- Monitor bundle size

## 🆘 Support

For deployment issues:

1. Check the troubleshooting section
2. Review platform-specific documentation
3. Check Zoom API status
4. Create an issue in the repository

---

**Remember**: Always test in a staging environment before deploying to production!
