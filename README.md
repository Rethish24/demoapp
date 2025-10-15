# Emergency Response Traffic Optimization System

A comprehensive emergency response system that optimizes traffic flow for ambulances through real-time coordination between ambulance operators, traffic police, and public drivers.

## 🚀 Features

### Core Features by Phase

#### Phase 1: Mobile Applications

1. **Ambulance Operator App** 🚑
   - Real-time GPS tracking and location sharing
   - Emergency request button with instant system activation
   - Optimized route suggestions with live traffic updates
   - Two-way communication with police officers
   - Live map visualization with ETA calculations

2. **Police Officer App** 👮
   - Emergency alerts for ambulances in jurisdiction
   - Traffic light control capabilities
   - Live map showing ambulance locations
   - Route clearing tools and coordination
   - Action logging and response feedback

3. **Public Driver App** 🚗
   - Proximity-based ambulance alerts (500m radius)
   - Direction-based notifications ("Ambulance approaching from left")
   - Alternative route suggestions
   - Emergency response guidelines
   - Acknowledgment system

#### Phase 2: Technology Stack

**Frontend (Mobile Apps)**
- React Native (cross-platform development)
- React Navigation for routing
- React Native Maps for location visualization
- Socket.IO client for real-time updates
- Firebase Cloud Messaging for push notifications

**Backend (Central System)**
- Node.js with Express.js
- Socket.IO for real-time communication
- MongoDB with Mongoose ODM
- JWT authentication
- RESTful API architecture

**Integration & Tools**
- Google Maps API for routing and traffic data
- Geolocation services for GPS tracking
- Twilio for SMS/WhatsApp alerts
- Firebase Admin SDK for notifications
- Geospatial indexing (MongoDB 2dsphere)

**Cloud Infrastructure**
- Designed for AWS/Google Cloud deployment
- Scalable architecture
- Real-time WebSocket connections
- Database clustering support

## 📁 Project Structure

```
emergency-response-traffic-system/
├── backend/                      # Node.js backend server
│   ├── models/                   # Database models
│   │   ├── User.js              # User authentication
│   │   ├── Ambulance.js         # Ambulance data
│   │   ├── Emergency.js         # Emergency records
│   │   └── TrafficLight.js      # Traffic control
│   ├── routes/                   # API routes
│   │   ├── auth.js              # Authentication
│   │   ├── emergency.js         # Emergency management
│   │   ├── ambulance.js         # Ambulance operations
│   │   ├── police.js            # Police coordination
│   │   ├── driver.js            # Driver interactions
│   │   └── traffic.js           # Traffic control
│   ├── sockets/                  # WebSocket handlers
│   │   └── socketHandler.js     # Real-time events
│   ├── utils/                    # Utility functions
│   │   ├── geoUtils.js          # Geolocation calculations
│   │   ├── notifications.js     # Push notifications
│   │   └── trafficControl.js    # Traffic light control
│   └── server.js                 # Main server file
│
├── ambulance-app/                # Ambulance Operator App
│   ├── src/
│   │   ├── screens/             # App screens
│   │   │   ├── LoginScreen.js
│   │   │   ├── HomeScreen.js
│   │   │   ├── EmergencyScreen.js
│   │   │   ├── RouteMapScreen.js
│   │   │   └── PoliceCoordinationScreen.js
│   │   └── services/            # API & Socket services
│   ├── App.js
│   └── package.json
│
├── police-app/                   # Police Officer App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js
│   │   │   ├── HomeScreen.js
│   │   │   ├── EmergencyListScreen.js
│   │   │   ├── EmergencyDetailScreen.js
│   │   │   ├── TrafficControlScreen.js
│   │   │   └── ProfileScreen.js
│   │   └── services/
│   ├── App.js
│   └── package.json
│
├── driver-app/                   # Public Driver App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js
│   │   │   ├── HomeScreen.js
│   │   │   ├── AlertDetailsScreen.js
│   │   │   ├── GuidelinesScreen.js
│   │   │   └── SettingsScreen.js
│   │   └── services/
│   ├── App.js
│   └── package.json
│
├── package.json                  # Backend dependencies
├── .env.example                  # Environment variables template
├── .gitignore
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- React Native development environment
- Android Studio / Xcode (for mobile development)

### Backend Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd emergency-response-traffic-system
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/emergency_response
JWT_SECRET=your_secret_key
GOOGLE_MAPS_API_KEY=your_google_maps_key
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_email
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

4. **Start MongoDB**
```bash
mongod --dbpath=/path/to/data
```

5. **Start the backend server**
```bash
npm start
# or for development with auto-reload
npm run dev
```

Server will run on `http://localhost:5000`

### Mobile Apps Setup

#### Ambulance App

```bash
cd ambulance-app
npm install
# For iOS
cd ios && pod install && cd ..
npx react-native run-ios
# For Android
npx react-native run-android
```

#### Police App

```bash
cd police-app
npm install
# For iOS
cd ios && pod install && cd ..
npx react-native run-ios
# For Android
npx react-native run-android
```

#### Driver App

```bash
cd driver-app
npm install
# For iOS
cd ios && pod install && cd ..
npx react-native run-ios
# For Android
npx react-native run-android
```

## 📱 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "ambulance_operator|police_officer|public_driver",
  "badgeNumber": "12345" (for police only)
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "ambulance_operator"
  }
}
```

### Emergency Endpoints

#### Create Emergency Request
```http
POST /api/emergency/create
Authorization: Bearer {token}
Content-Type: application/json

{
  "ambulanceId": "ambulance_id",
  "operatorId": "operator_id",
  "startLocation": {
    "coordinates": [longitude, latitude],
    "address": "123 Main St"
  },
  "destination": {
    "coordinates": [longitude, latitude],
    "address": "City Hospital",
    "facilityName": "City General Hospital"
  },
  "priority": "critical|high|medium|low",
  "patientInfo": {
    "age": 45,
    "gender": "M",
    "condition": "Cardiac arrest"
  }
}
```

#### Update Ambulance Location
```http
POST /api/emergency/update-location
Authorization: Bearer {token}
Content-Type: application/json

{
  "emergencyId": "emergency_id",
  "location": [longitude, latitude],
  "speed": 65,
  "heading": 180
}
```

#### Complete Emergency
```http
POST /api/emergency/complete
Authorization: Bearer {token}
Content-Type: application/json

{
  "emergencyId": "emergency_id"
}
```

### Police Endpoints

#### Record Police Action
```http
POST /api/police/action
Authorization: Bearer {token}
Content-Type: application/json

{
  "emergencyId": "emergency_id",
  "officerId": "officer_id",
  "action": "Traffic lights controlled",
  "location": [longitude, latitude]
}
```

#### Acknowledge Emergency
```http
POST /api/police/acknowledge
Authorization: Bearer {token}
Content-Type: application/json

{
  "emergencyId": "emergency_id",
  "officerId": "officer_id"
}
```

### Traffic Control Endpoints

#### Control Traffic Light
```http
POST /api/traffic/control
Authorization: Bearer {token}
Content-Type: application/json

{
  "intersectionId": "INT-001",
  "emergencyId": "emergency_id",
  "newState": "green|red|yellow",
  "duration": 60
}
```

### Driver Endpoints

#### Acknowledge Alert
```http
POST /api/driver/acknowledge
Authorization: Bearer {token}
Content-Type: application/json

{
  "emergencyId": "emergency_id",
  "driverId": "driver_id"
}
```

## 🔌 WebSocket Events

### Client -> Server Events

```javascript
// Join emergency room
socket.emit('join:emergency', emergencyId);

// Join police room
socket.emit('join:police', officerId);

// Join driver room
socket.emit('join:driver', driverId);

// Update ambulance location
socket.emit('ambulance:location:update', {
  emergencyId,
  location: [longitude, latitude],
  speed: 65,
  heading: 180
});

// Police response
socket.emit('police:response', {
  emergencyId,
  action: 'Traffic cleared',
  location: [longitude, latitude]
});

// Driver acknowledgment
socket.emit('driver:acknowledge', {
  emergencyId,
  driverId
});
```

### Server -> Client Events

```javascript
// Emergency created
socket.on('emergency:created', (data) => {
  // data: { emergencyId, ambulanceId, location, destination }
});

// Ambulance location update
socket.on('ambulance:location', (data) => {
  // data: { emergencyId, location, speed, heading, timestamp }
});

// Police action
socket.on('police:action', (data) => {
  // data: { action, location, timestamp }
});

// Driver acknowledged
socket.on('driver:acknowledged', (data) => {
  // data: { driverId, timestamp }
});

// Traffic status update
socket.on('traffic:status', (data) => {
  // data: { intersectionId, status, timestamp }
});

// Ambulance approaching (for drivers)
socket.on('ambulance:approaching', (data) => {
  // data: { emergencyId, distance, direction }
});
```

## 🎯 Usage Examples

### Creating an Emergency (Ambulance App)

```javascript
// 1. Get current location
const location = await getCurrentLocation();

// 2. Create emergency request
const response = await requestEmergency({
  ambulanceId: 'amb_123',
  operatorId: 'op_456',
  startLocation: {
    coordinates: [location.longitude, location.latitude],
    address: 'Current Location'
  },
  destination: {
    coordinates: [-122.4194, 37.7749],
    address: 'San Francisco General Hospital',
    facilityName: 'SF General'
  },
  priority: 'critical',
  patientInfo: {
    condition: 'Cardiac arrest',
    age: 55,
    gender: 'M'
  }
});

// 3. Start location tracking
startLocationTracking(response.data.emergency.id);

// 4. Navigate to emergency screen
navigation.navigate('Emergency', {
  emergencyId: response.data.emergency.id
});
```

### Police Action Recording (Police App)

```javascript
// Record traffic control action
await recordPoliceAction(
  emergencyId,
  officerId,
  'Traffic lights set to green - Main St intersection',
  [longitude, latitude]
);

// Control traffic light
await controlTrafficLight(
  'INT-001',
  emergencyId,
  'green',
  60 // duration in seconds
);
```

### Driver Alert Handling (Driver App)

```javascript
// Listen for ambulance alerts
socket.on('ambulance:approaching', (data) => {
  Alert.alert(
    '🚨 AMBULANCE ALERT',
    'An ambulance is approaching. Please pull over to the right.',
    [
      { text: 'Acknowledge', onPress: () => handleAcknowledge(data.emergencyId) }
    ]
  );
});

// Acknowledge alert
const handleAcknowledge = async (emergencyId) => {
  await acknowledgeAlert(emergencyId, driverId);
  Alert.alert('Thank You', 'Your cooperation helps save lives!');
};
```

## 🔐 Security Features

1. **Authentication**
   - JWT-based authentication
   - Password hashing with bcrypt
   - Token expiration and refresh

2. **Authorization**
   - Role-based access control (RBAC)
   - Endpoint protection by user role
   - Ambulance verification (RFID + biometric)

3. **Data Privacy**
   - Encrypted communications
   - Anonymized user data
   - GDPR compliance ready
   - Location data encryption

4. **Verification**
   - Ambulance RFID tag verification
   - Police badge number validation
   - Biometric authentication support
   - Prevent fake emergency requests

## 📊 Database Schema

### User Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: Enum ['ambulance_operator', 'police_officer', 'public_driver'],
  ambulanceId: ObjectId (ref: Ambulance),
  badgeNumber: String,
  jurisdiction: String,
  vehicleInfo: Object,
  fcmToken: String,
  biometricHash: String,
  isVerified: Boolean,
  createdAt: Date
}
```

### Emergency Collection
```javascript
{
  ambulance: ObjectId (ref: Ambulance),
  operator: ObjectId (ref: User),
  startLocation: {
    type: 'Point',
    coordinates: [Number],
    address: String
  },
  destination: {
    type: 'Point',
    coordinates: [Number],
    address: String,
    facilityName: String
  },
  currentRoute: {
    polyline: String,
    distance: Number,
    estimatedDuration: Number
  },
  priority: Enum ['critical', 'high', 'medium', 'low'],
  status: Enum ['active', 'completed', 'cancelled'],
  assignedPolice: [ObjectId],
  policeActions: [Object],
  trafficLightsControlled: [Object],
  notifiedDrivers: [Object],
  responseTime: Number,
  startTime: Date,
  endTime: Date
}
```

## 🚀 Deployment

### Backend Deployment (AWS/Heroku)

1. **Environment Setup**
```bash
# Set environment variables in your hosting platform
DATABASE_URL=mongodb://...
JWT_SECRET=...
GOOGLE_MAPS_API_KEY=...
```

2. **Deploy to Heroku**
```bash
heroku create emergency-response-api
git push heroku main
heroku config:set MONGODB_URI=...
```

3. **Deploy to AWS**
- Use AWS Elastic Beanstalk or EC2
- Configure MongoDB Atlas for database
- Set up Load Balancer for scaling
- Configure CloudWatch for monitoring

### Mobile App Deployment

1. **iOS (App Store)**
```bash
cd ambulance-app/ios
fastlane ios beta
```

2. **Android (Play Store)**
```bash
cd ambulance-app/android
./gradlew bundleRelease
```

## 🧪 Testing

### Backend Tests
```bash
npm test
```

### Mobile App Tests
```bash
cd ambulance-app
npm test
```

## 📈 Performance Optimization

1. **Backend**
   - Database indexing (geospatial, timestamps)
   - Caching with Redis
   - Connection pooling
   - Load balancing

2. **Mobile Apps**
   - Image optimization
   - Lazy loading
   - Memoization
   - Code splitting

3. **Real-time Updates**
   - WebSocket connection management
   - Event throttling
   - Offline support with queue

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Support

For support and questions:
- Email: support@emergency-response.com
- Documentation: https://docs.emergency-response.com
- Issues: GitHub Issues

## 🙏 Acknowledgments

- Emergency services professionals for their input
- Traffic management authorities
- Open source community

## 🔄 Future Enhancements

1. **Phase 1 Improvements**
   - AI-powered route optimization
   - Predictive traffic analysis
   - Multi-language support
   - Voice commands

2. **Phase 2 Features**
   - Integration with smart city infrastructure
   - Drone coordination
   - Automated traffic light sequencing
   - Hospital bed availability integration

3. **Phase 3 Expansion**
   - Fire truck and police car support
   - Public transport coordination
   - Weather condition integration
   - Machine learning for pattern recognition

---

**Built with ❤️ to save lives**
