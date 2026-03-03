# 💬 Health Care Assistant Demo - Quick Setup Guide

## 📋 Requirements

### System Requirements
- **Node.js**: v16 or higher
- **npm**: v7 or higher
- **RAM**: Minimum 2GB
- **Internet**: Required for npm packages

### Supported Platforms
- ✅ Web (Browser) - Easiest
- ✅ Android
- ✅ iOS (Mac required)

---

## ⚡ Quick Start (3 Minutes)

### Step 1: Extract & Navigate
```bash
tar -xzf Health_Care_Assistant_30.tar.gz
cd Health_Care_Assistant_30
```

### Step 2: Install Global Tools (First Time Only)
```bash
npm install -g expo-cli
```

### Step 3: Setup Environment
```bash
cp .env.example .env
# Edit .env if needed
```

### Step 4: Install Dependencies
```bash
npm install
```

### Step 5: Start App
```bash
npm start
```

**Then press `w` for Web** - Opens in browser instantly!

---

## 🖥️ Run on Different Platforms

### Web (Recommended for Demo)
```bash
npm start
# Press 'w'
# Access at http://localhost:19006
```

### Android Emulator
```bash
npm start
# Press 'a'
# (Requires Android Studio)
```

### Physical Android Device
```bash
npm start
# Scan QR code with Expo App or Camera
```

### iOS (Mac Only)
```bash
npm start
# Press 'i'
```

---

## ✨ Features (30% Demo Version)

✅ Chat Interface
- Text-based chat with AI
- Typewriter text animation
- Real-time responses

✅ User-Friendly UI
- Water background animation
- Responsive design
- Beautiful gradient effects

⚠️ **Not Included** (See 100% version):
- Voice recording
- Doctor portal
- Audio processing

---

## ⚙️ Configuration

### Backend API (Optional)
Edit `.env`:
```env
API_BASE_URL=http://YOUR_BACKEND_IP:5000
```

---

## 🐛 Quick Fixes

### npm install error?
```bash
npm cache clean --force
rm -rf node_modules
npm install
```

### Port already in use?
```bash
npm start -- --tunnel
```

### Can't see changes?
```bash
# Hard refresh in browser
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (Mac)
```

---

## 📦 What's Installed

- `expo` & `react-native` - Framework
- `expo-router` - Navigation
- `react-native-svg` - Icons
- `expo-linear-gradient` - Styling

---

## 🚀 Deployment

### Deploy to Web
```bash
npm run build:web
# Share the 'dist' folder
```

### Share with Expo
```bash
expo publish
# Get shareable link
```

---

## ✅ Checklist

- [ ] Node.js installed
- [ ] npm installed
- [ ] Dependencies installed
- [ ] .env configured
- [ ] App starts without errors
- [ ] Chat works in browser

---

## 📞 Need Help?

- **Expo Docs**: https://docs.expo.dev/
- **React Native**: https://reactnative.dev/

**Ready to demo! 🎉**
