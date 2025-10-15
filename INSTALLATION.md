# Installation Guide

This guide will help you set up the Emergency Response Traffic Optimization System on your local development environment.

## Table of Contents
- [System Requirements](#system-requirements)
- [Backend Setup](#backend-setup)
- [Mobile Apps Setup](#mobile-apps-setup)
- [Database Configuration](#database-configuration)
- [API Keys Configuration](#api-keys-configuration)
- [Running the System](#running-the-system)
- [Troubleshooting](#troubleshooting)

## System Requirements

### Required Software

- **Node.js**: v16.0.0 or higher
- **npm**: v8.0.0 or higher (comes with Node.js)
- **MongoDB**: v5.0.0 or higher
- **Git**: Latest version

### For Mobile Development

#### React Native Environment
- **Node.js** and **npm** (as above)
- **Watchman** (for macOS)
- **Java Development Kit (JDK)**: Version 11

#### iOS Development (macOS only)
- **Xcode**: Latest version from App Store
- **CocoaPods**: Latest version
- **iOS Simulator** or physical iOS device

#### Android Development
- **Android Studio**: Latest version
- **Android SDK**: API Level 30 or higher
- **Android Emulator** or physical Android device

### Recommended System Specs

- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 10GB free space minimum
- **OS**: macOS, Windows 10/11, or Linux (Ubuntu 20.04+)

## Backend Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-repo/emergency-response-system.git
cd emergency-response-system
```

### Step 2: Install Backend Dependencies

```bash
npm install
```

This will install all required packages including:
- Express.js (web framework)
- Socket.IO (real-time communication)
- Mongoose (MongoDB ODM)
- JWT (authentication)
- And other dependencies

### Step 3: Configure Environment Variables

1. Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

2. Edit `.env` with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/emergency_response

# JWT Secret (generate a random string)
JWT_SECRET=your_very_secure_random_secret_key_here

# Google Maps API (get from Google Cloud Console)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Firebase Configuration (for push notifications)
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email

# Twilio (for SMS/WhatsApp)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Geofencing
ALERT_RADIUS_METERS=500
```

### Step 4: Start MongoDB

#### On macOS (with Homebrew):
```bash
brew services start mongodb-community
```

#### On Linux:
```bash
sudo systemctl start mongod
```

#### On Windows:
```bash
net start MongoDB
```

#### Or using Docker:
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Step 5: Verify MongoDB Connection

```bash
mongosh
# Or for older versions:
mongo
```

You should see the MongoDB shell prompt.

### Step 6: Start the Backend Server

```bash
# For production
npm start

# For development (with auto-reload)
npm run dev
```

You should see:
```
🚀 Server running on port 5000
✅ MongoDB Connected
🔌 Socket.IO initialized
```

## Mobile Apps Setup

### General Setup for All Apps

Each mobile app (ambulance-app, police-app, driver-app) follows the same setup process:

### Step 1: Navigate to App Directory

```bash
# For Ambulance App
cd ambulance-app

# For Police App
cd police-app

# For Driver App
cd driver-app
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Update API Configuration

Edit `src/services/api.js` and `src/services/socketService.js`:

```javascript
// For local development
const API_BASE_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

// For physical device testing (replace with your computer's IP)
const API_BASE_URL = 'http://192.168.1.xxx:5000/api';
const SOCKET_URL = 'http://192.168.1.xxx:5000';
```

To find your local IP:

**macOS/Linux:**
```bash
ifconfig | grep "inet "
```

**Windows:**
```bash
ipconfig
```

### iOS Setup (macOS only)

1. **Install CocoaPods** (if not already installed):
```bash
sudo gem install cocoapods
```

2. **Install iOS dependencies**:
```bash
cd ios
pod install
cd ..
```

3. **Run on iOS Simulator**:
```bash
npx react-native run-ios
```

4. **Run on specific iOS device**:
```bash
npx react-native run-ios --device "iPhone Name"
```

### Android Setup

1. **Open Android Studio**:
   - Open Android Studio
   - Configure Android SDK (API Level 30+)
   - Create an Android Virtual Device (AVD) or connect a physical device

2. **Enable USB Debugging** (for physical device):
   - Settings → About Phone → Tap "Build Number" 7 times
   - Settings → Developer Options → Enable "USB Debugging"

3. **Verify device connection**:
```bash
adb devices
```

4. **Run on Android**:
```bash
npx react-native run-android
```

## Database Configuration

### Create Initial Data

You can create test users and data using MongoDB shell:

```javascript
use emergency_response

// Create an ambulance operator
db.users.insertOne({
  name: "John Operator",
  email: "operator@test.com",
  password: "$2a$10$...", // Use bcrypt hash
  phone: "+1234567890",
  role: "ambulance_operator",
  isActive: true,
  isVerified: true,
  createdAt: new Date()
})

// Create a police officer
db.users.insertOne({
  name: "Officer Smith",
  email: "police@test.com",
  password: "$2a$10$...", // Use bcrypt hash
  phone: "+1234567891",
  role: "police_officer",
  badgeNumber: "12345",
  jurisdiction: "Downtown",
  isActive: true,
  isVerified: true,
  createdAt: new Date()
})

// Create a public driver
db.users.insertOne({
  name: "Jane Driver",
  email: "driver@test.com",
  password: "$2a$10$...", // Use bcrypt hash
  phone: "+1234567892",
  role: "public_driver",
  isActive: true,
  isVerified: true,
  createdAt: new Date()
})
```

### Create Geospatial Indexes

```javascript
db.ambulances.createIndex({ currentLocation: "2dsphere" })
db.emergencies.createIndex({ "startLocation": "2dsphere" })
db.emergencies.createIndex({ "destination": "2dsphere" })
db.trafficlights.createIndex({ location: "2dsphere" })
```

## API Keys Configuration

### Google Maps API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable these APIs:
   - Maps JavaScript API
   - Directions API
   - Geocoding API
   - Distance Matrix API
4. Create credentials (API Key)
5. Add the key to `.env` file

### Firebase (Push Notifications)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Add iOS and Android apps
4. Download configuration files:
   - `google-services.json` (Android) → Place in `android/app/`
   - `GoogleService-Info.plist` (iOS) → Place in `ios/`
5. Go to Project Settings → Service Accounts
6. Generate new private key
7. Add credentials to `.env` file

### Twilio (SMS/WhatsApp)

1. Sign up at [Twilio](https://www.twilio.com/)
2. Get Account SID and Auth Token from dashboard
3. Get a Twilio phone number
4. Add credentials to `.env` file

## Running the System

### Complete Startup Sequence

1. **Start MongoDB**:
```bash
# Check if running
mongosh
```

2. **Start Backend Server** (in root directory):
```bash
npm run dev
```

3. **Start Ambulance App** (new terminal):
```bash
cd ambulance-app
npx react-native start
# In another terminal
npx react-native run-ios  # or run-android
```

4. **Start Police App** (new terminal):
```bash
cd police-app
npx react-native start
npx react-native run-ios  # or run-android
```

5. **Start Driver App** (new terminal):
```bash
cd driver-app
npx react-native start
npx react-native run-ios  # or run-android
```

### Testing the System

1. **Register/Login** to each app with different roles
2. **Create an emergency** from the Ambulance App
3. **Check Police App** for the emergency alert
4. **Check Driver App** for proximity alerts
5. **Monitor backend logs** for real-time events

## Troubleshooting

### Backend Issues

**MongoDB Connection Failed**
```
Error: Could not connect to MongoDB
```
Solution:
- Ensure MongoDB is running: `mongosh`
- Check MONGODB_URI in `.env`
- Try: `mongodb://127.0.0.1:27017/emergency_response`

**Port Already in Use**
```
Error: Port 5000 is already in use
```
Solution:
- Change PORT in `.env` to another port (e.g., 5001)
- Or kill the process: `lsof -ti:5000 | xargs kill -9` (macOS/Linux)

### React Native Issues

**Metro Bundler Not Starting**
```bash
# Clear cache
npx react-native start --reset-cache
```

**iOS Build Failed**
```bash
# Clean build
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npx react-native run-ios
```

**Android Build Failed**
```bash
# Clean gradle
cd android
./gradlew clean
cd ..
npx react-native run-android
```

**Cannot Connect to Backend from Physical Device**
- Make sure device and computer are on same WiFi
- Update API_BASE_URL with your computer's local IP
- Disable firewall for port 5000
- For Android: Run `adb reverse tcp:5000 tcp:5000`

### Common Errors

**EADDRINUSE: Port already in use**
```bash
# Find and kill process
lsof -i :5000
kill -9 <PID>
```

**Module not found**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Xcode Build Error**
```bash
# Update CocoaPods
cd ios
pod deintegrate
pod install
cd ..
```

## Next Steps

After successful installation:

1. Read the [API Documentation](README.md#-api-documentation)
2. Explore the [Usage Examples](README.md#-usage-examples)
3. Set up [Testing Environment](#testing-the-system)
4. Configure [Production Deployment](README.md#-deployment)

## Support

If you encounter issues not covered here:

1. Check the [main README](README.md)
2. Search existing GitHub issues
3. Create a new issue with:
   - Error message
   - Steps to reproduce
   - System information (OS, Node version, etc.)

---

Happy coding! 🚀
