# Zoom SDK Troubleshooting Guide

## 🐛 **Current Issue: `Cannot read properties of undefined (reading 'init')`**

This error occurs when the Zoom Meeting SDK is not properly imported or loaded.

## 🔧 **Solutions to Try**

### 1. **Update Package Version**

```bash
cd frontend
npm uninstall @zoom/meetingsdk
npm install @zoom/meetingsdk@latest
```

### 2. **Check Package Installation**

```bash
cd frontend
npm list @zoom/meetingsdk
```

### 3. **Clear Cache and Reinstall**

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### 4. **Alternative Import Methods**

Try these different import patterns in your component:

#### Method A: Default Import
```javascript
import ZoomMtgEmbedded from '@zoom/meetingsdk';
```

#### Method B: Named Import
```javascript
import { ZoomMtgEmbedded } from '@zoom/meetingsdk';
```

#### Method C: Dynamic Import
```javascript
const ZoomSDK = await import('@zoom/meetingsdk');
const ZoomMtgEmbedded = ZoomSDK.default || ZoomSDK;
```

#### Method D: Require (if using CommonJS)
```javascript
const ZoomMtgEmbedded = require('@zoom/meetingsdk');
```

## 🔍 **Debug Steps**

### 1. **Check Console Logs**
Look for these messages in the browser console:
- "Zoom SDK loaded via default import"
- "Zoom SDK loaded via named import"
- "Zoom SDK loaded via direct import"

### 2. **Verify Package Structure**
```bash
cd frontend/node_modules/@zoom/meetingsdk
ls -la
```

### 3. **Check Package.json in node_modules**
```bash
cat frontend/node_modules/@zoom/meetingsdk/package.json
```

## 🚀 **Alternative Implementation**

If the SDK import continues to fail, try this alternative approach:

### 1. **Use CDN Instead of NPM**

Add to your `index.html`:
```html
<script src="https://source.zoom.us/4.0.0/lib/av/zoom-meeting-embedded-1.9.6.min.js"></script>
```

### 2. **Update Component to Use Global**

```javascript
// In your component
const ZoomMtgEmbedded = window.ZoomMtgEmbedded;
```

### 3. **Check for Global Object**

```javascript
console.log('Global ZoomMtgEmbedded:', window.ZoomMtgEmbedded);
```

## 📋 **Common Issues & Solutions**

### Issue 1: Package Not Found
**Error**: `Module not found: Can't resolve '@zoom/meetingsdk'`
**Solution**: 
```bash
npm install @zoom/meetingsdk
```

### Issue 2: Import/Export Mismatch
**Error**: `Cannot read properties of undefined`
**Solution**: Try different import methods (see above)

### Issue 3: Version Compatibility
**Error**: SDK methods not available
**Solution**: Update to latest version
```bash
npm install @zoom/meetingsdk@latest
```

### Issue 4: Vite/Webpack Issues
**Error**: Build errors with dynamic imports
**Solution**: Add to `vite.config.js`:
```javascript
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['@zoom/meetingsdk']
  }
})
```

## 🧪 **Testing Steps**

### 1. **Test Import in Console**
Open browser console and try:
```javascript
import('@zoom/meetingsdk').then(console.log);
```

### 2. **Test Global Object**
```javascript
console.log(window.ZoomMtgEmbedded);
```

### 3. **Test Component Mount**
Add this to your component:
```javascript
useEffect(() => {
  console.log('ZoomMtgEmbedded available:', !!ZoomMtgEmbedded);
  console.log('ZoomMtgEmbedded methods:', ZoomMtgEmbedded ? Object.keys(ZoomMtgEmbedded) : 'undefined');
}, []);
```

## 🔄 **Fallback Implementation**

If all else fails, use this fallback:

```javascript
const ZoomMeeting = ({ meetingData, userInfo, onBack }) => {
  const [sdkLoaded, setSdkLoaded] = useState(false);
  
  useEffect(() => {
    // Try to load SDK
    const loadSDK = async () => {
      try {
        const sdk = await import('@zoom/meetingsdk');
        setSdkLoaded(true);
        console.log('SDK loaded successfully');
      } catch (error) {
        console.error('Failed to load SDK:', error);
        setError('Failed to load Zoom SDK. Please refresh the page.');
      }
    };
    
    loadSDK();
  }, []);
  
  if (!sdkLoaded) {
    return (
      <div className="loading">
        Loading Zoom SDK...
      </div>
    );
  }
  
  // Rest of your component
};
```

## 📞 **Getting Help**

If the issue persists:

1. **Check Zoom Documentation**: [Zoom Meeting SDK Docs](https://developers.zoom.us/docs/meeting-sdk/)
2. **Zoom Developer Forum**: [devforum.zoom.us](https://devforum.zoom.us/)
3. **GitHub Issues**: Check the [@zoom/meetingsdk](https://github.com/zoom/meetingsdk) repository

## 🎯 **Quick Fix Commands**

```bash
# Complete reset
cd frontend
rm -rf node_modules package-lock.json
npm install

# Update SDK
npm install @zoom/meetingsdk@latest

# Check installation
npm list @zoom/meetingsdk
```

---

**Note**: The most common cause is version mismatch or incorrect import syntax. Try the solutions in order, and the issue should be resolved.
