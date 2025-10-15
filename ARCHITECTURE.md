# System Architecture

## Overview

The Emergency Response Traffic Optimization System is built using a microservices-inspired architecture with real-time communication capabilities. The system consists of a central backend server and three mobile applications that communicate via RESTful APIs and WebSocket connections.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     Mobile Applications                          │
├───────────────┬──────────────────┬──────────────────────────────┤
│   Ambulance   │   Police Officer │   Public Driver              │
│      App      │        App        │      App                     │
│  (React Native)│  (React Native)  │  (React Native)             │
└───────┬───────┴────────┬─────────┴────────┬───────────────────┘
        │                │                  │
        │    REST API    │    WebSocket     │
        ▼                ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway / Load Balancer                   │
└─────────────────────────────────────────────────────────────────┘
        │                                  │
        ▼                                  ▼
┌──────────────────────┐         ┌──────────────────────┐
│   HTTP Server        │         │   WebSocket Server   │
│   (Express.js)       │         │   (Socket.IO)        │
└──────────┬───────────┘         └──────────┬───────────┘
           │                                │
           ├────────────────┬───────────────┤
           │                │               │
           ▼                ▼               ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Auth Service │  │Emergency Svc │  │Traffic Svc   │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │
       └─────────────────┴─────────────────┘
                         │
                         ▼
           ┌─────────────────────────────┐
           │      Database Layer          │
           │      (MongoDB)               │
           │  - Users                     │
           │  - Ambulances               │
           │  - Emergencies              │
           │  - Traffic Lights           │
           │  (with 2dsphere indexes)    │
           └─────────────────────────────┘
                         │
           ┌─────────────┴──────────────┐
           │                            │
           ▼                            ▼
┌──────────────────┐        ┌──────────────────┐
│ External APIs    │        │  Notification    │
│ - Google Maps    │        │  Services        │
│ - Traffic Data   │        │  - Firebase FCM  │
│ - Weather        │        │  - Twilio SMS    │
└──────────────────┘        └──────────────────┘
```

## Component Architecture

### 1. Mobile Applications Layer

#### Ambulance Operator App
**Purpose**: Interface for emergency medical personnel

**Key Components**:
- **Authentication Module**: Login/logout, token management
- **Location Tracker**: Continuous GPS tracking
- **Emergency Manager**: Create, update, complete emergencies
- **Route Visualizer**: Real-time map with optimal routes
- **Communication Hub**: Chat/call with police officers

**State Management**:
- AsyncStorage for persistent data
- React Context for app-wide state
- Real-time updates via WebSocket

#### Police Officer App
**Purpose**: Traffic coordination for law enforcement

**Key Components**:
- **Dashboard**: Active emergencies overview
- **Traffic Controller**: Manual traffic light control
- **Action Logger**: Record police interventions
- **Map Viewer**: Live ambulance tracking
- **Alert Manager**: Emergency notifications

**Navigation**:
- Bottom Tab Navigator (Home, Emergencies, Traffic, Profile)
- Stack Navigator for details screens

#### Public Driver App
**Purpose**: Alert system for public drivers

**Key Components**:
- **Alert Receiver**: Proximity-based notifications
- **Guidelines Viewer**: Emergency response instructions
- **Location Sharer**: Background location tracking
- **Acknowledgment System**: Confirm alert receipt
- **Settings Manager**: Customize alert preferences

**Features**:
- Background location updates
- Push notifications
- Sound/vibration alerts
- Offline support

### 2. Backend Server Layer

#### HTTP Server (Express.js)

**Middleware Stack**:
```javascript
1. CORS Handler
2. Body Parser (JSON, URLEncoded)
3. JWT Authentication
4. Request Logger
5. Error Handler
```

**Route Modules**:
- `/api/auth` - Authentication endpoints
- `/api/emergency` - Emergency management
- `/api/ambulance` - Ambulance operations
- `/api/police` - Police actions
- `/api/driver` - Driver interactions
- `/api/traffic` - Traffic control

#### WebSocket Server (Socket.IO)

**Event Categories**:

1. **Connection Management**
   - Client connection/disconnection
   - Room joining (emergency, police, driver)
   - Reconnection handling

2. **Real-time Updates**
   - `ambulance:location` - GPS updates
   - `emergency:created` - New emergency
   - `police:action` - Police intervention
   - `driver:acknowledged` - Driver response
   - `traffic:status` - Light control updates

3. **Broadcast Patterns**
   - Room-based broadcasting
   - Proximity-based targeting
   - Priority-based delivery

### 3. Service Layer

#### Authentication Service
**Responsibilities**:
- User registration and login
- JWT token generation/validation
- Password hashing (bcrypt)
- Biometric verification
- Role-based access control

**Security Features**:
- Token expiration (7 days)
- Refresh token mechanism
- Rate limiting
- IP whitelisting (production)

#### Emergency Service
**Responsibilities**:
- Create emergency requests
- Calculate optimal routes
- Update ambulance locations
- Notify nearby officers/drivers
- Control traffic lights
- Track response times
- Complete emergencies

**Workflow**:
```
1. Receive emergency request
2. Validate ambulance credentials
3. Calculate route (Google Maps API)
4. Find nearby police (geospatial query)
5. Find nearby drivers (geospatial query)
6. Send notifications (FCM/Twilio)
7. Control traffic lights
8. Emit real-time events
9. Return emergency details
```

#### Geolocation Service
**Responsibilities**:
- Route calculation
- Distance computation (Haversine formula)
- Find nearby entities
- Geofencing
- ETA estimation

**Algorithms**:
- **Haversine Formula**: Distance calculation
  ```javascript
  distance = R × 2 × arctan2(√a, √(1−a))
  where a = sin²(Δφ/2) + cos φ1 × cos φ2 × sin²(Δλ/2)
  ```
- **A* Pathfinding**: Optimal route (via Google Maps)
- **Geospatial Indexing**: MongoDB 2dsphere

#### Traffic Control Service
**Responsibilities**:
- Traffic light control via APIs
- Green wave creation
- Intersection clearing
- Control history tracking
- Reset to normal operation

**Integration**:
- RESTful API calls to traffic systems
- Fallback to manual control
- Real-time status updates
- Failure handling

#### Notification Service
**Responsibilities**:
- Push notifications (Firebase FCM)
- SMS alerts (Twilio)
- WhatsApp messages (Twilio)
- Email notifications
- Bulk notifications

**Delivery Strategies**:
- Priority queue (critical → high → medium → low)
- Retry mechanism
- Delivery confirmation
- Fallback channels

### 4. Data Layer

#### Database Schema

**Users Collection**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (indexed, unique),
  password: String (hashed),
  phone: String,
  role: Enum,
  ambulanceId: ObjectId,
  badgeNumber: String,
  fcmToken: String,
  isVerified: Boolean,
  createdAt: Date
}
```

**Ambulances Collection**
```javascript
{
  _id: ObjectId,
  vehicleNumber: String (indexed, unique),
  rfidTag: String (unique),
  operator: ObjectId,
  currentLocation: {
    type: "Point",
    coordinates: [longitude, latitude]
  } (2dsphere indexed),
  status: Enum,
  speed: Number,
  heading: Number,
  equipment: Array,
  updatedAt: Date
}
```

**Emergencies Collection**
```javascript
{
  _id: ObjectId,
  ambulance: ObjectId,
  operator: ObjectId,
  startLocation: GeoJSON Point (2dsphere),
  destination: GeoJSON Point (2dsphere),
  currentRoute: {
    polyline: String,
    distance: Number,
    estimatedDuration: Number
  },
  priority: Enum,
  status: Enum,
  assignedPolice: [ObjectId],
  policeActions: Array,
  trafficLightsControlled: Array,
  notifiedDrivers: Array,
  timeline: Array,
  responseTime: Number,
  startTime: Date (indexed),
  endTime: Date
}
```

**Indexes**:
- Geospatial: 2dsphere on location fields
- Compound: (status, startTime) for queries
- Text: For search functionality
- TTL: For auto-cleanup of old emergencies

### 5. External Integrations

#### Google Maps API
**Usage**:
- Route calculation with traffic data
- Geocoding (address ↔ coordinates)
- Distance matrix
- Traffic layer visualization

**Optimization**:
- Request caching
- Batch requests
- Fallback to basic calculation

#### Firebase Cloud Messaging
**Usage**:
- Push notifications to mobile apps
- Topic-based messaging
- Device group messaging

**Implementation**:
- Server-side Admin SDK
- Client-side SDKs in apps
- Token management

#### Twilio API
**Usage**:
- SMS alerts to police
- WhatsApp messages
- Voice calls (future)

**Features**:
- Message templates
- Delivery status tracking
- Cost optimization

## Data Flow

### Emergency Creation Flow

```
┌─────────────┐
│ Ambulance   │
│ Operator    │
└──────┬──────┘
       │ 1. Request Emergency
       ▼
┌──────────────────┐
│  Backend API     │
│  /api/emergency  │
│     /create      │
└──────┬───────────┘
       │
       │ 2. Validate & Save
       ▼
┌──────────────────┐
│    MongoDB       │
│  Save Emergency  │
└──────┬───────────┘
       │
       ├─── 3. Calculate Route ────► Google Maps API
       │
       ├─── 4. Find Nearby Police ─► Geospatial Query
       │
       ├─── 5. Find Nearby Drivers ► Geospatial Query
       │
       ├─── 6. Send Notifications ─► Firebase FCM
       │                            ► Twilio SMS
       │
       ├─── 7. Control Lights ─────► Traffic API
       │
       └─── 8. Emit Events ────────► Socket.IO
                                      │
       ┌──────────────────────────────┴──────────┐
       │                                         │
       ▼                                         ▼
┌─────────────┐                          ┌─────────────┐
│   Police    │                          │   Driver    │
│   Officers  │                          │   Apps      │
└─────────────┘                          └─────────────┘
   Receive Alert                          Receive Alert
```

### Real-time Location Update Flow

```
┌─────────────┐
│ Ambulance   │
│ App (GPS)   │
└──────┬──────┘
       │ Every 3 seconds
       │
       │ 1. Socket Emit
       ▼
┌──────────────────┐
│  Socket.IO       │
│  Server          │
└──────┬───────────┘
       │
       │ 2. Broadcast to Room
       ├────────────────┐
       │                │
       ▼                ▼
┌─────────────┐   ┌─────────────┐
│   Police    │   │   Driver    │
│   Apps      │   │   Apps      │
└─────────────┘   └─────────────┘
  Update Map       Check Proximity
                   → Show Alert
```

## Security Architecture

### Authentication Flow

```
1. User Login
   ├─► Validate Credentials (bcrypt.compare)
   ├─► Generate JWT Token (7 day expiry)
   └─► Return Token + User Info

2. Authenticated Request
   ├─► Extract Token from Header
   ├─► Verify Token (jwt.verify)
   ├─► Decode User Info
   ├─► Check User Role
   └─► Process Request
```

### Authorization Levels

```
Ambulance Operator:
  ✓ Create emergencies
  ✓ Update location
  ✓ View own emergencies
  ✓ Complete emergencies
  ✗ Control traffic lights
  ✗ Access all emergencies

Police Officer:
  ✓ View active emergencies
  ✓ Record actions
  ✓ Control traffic lights
  ✓ Acknowledge alerts
  ✗ Create emergencies
  ✗ Complete emergencies

Public Driver:
  ✓ Receive alerts
  ✓ Acknowledge alerts
  ✓ View guidelines
  ✗ Control anything
  ✗ View emergency details

Admin:
  ✓ Full access
  ✓ User management
  ✓ System configuration
  ✓ Analytics
```

## Scalability Considerations

### Horizontal Scaling

**Load Balancing**:
- NGINX reverse proxy
- Round-robin distribution
- Health checks
- Sticky sessions for WebSocket

**Database Sharding**:
- Shard by geographic region
- Replica sets for read scaling
- Caching layer (Redis)

**Microservices Migration**:
```
Future Architecture:
- Auth Service (Dedicated)
- Emergency Service
- Notification Service
- Geolocation Service
- Analytics Service
```

### Performance Optimization

**Backend**:
- Connection pooling
- Query optimization
- Index usage
- Caching (Redis)
- CDN for static assets

**Mobile Apps**:
- Image optimization
- Lazy loading
- Memoization
- Code splitting
- Offline support

**Database**:
- Compound indexes
- Aggregation pipelines
- Read replicas
- TTL indexes for cleanup

## Monitoring & Logging

### Logging Strategy

```javascript
// Different log levels
- ERROR: System failures
- WARN: Potential issues
- INFO: Important events
- DEBUG: Development info

// What to log
- API requests/responses
- Emergency events
- Location updates
- Notification delivery
- Error stack traces
```

### Monitoring Metrics

- **Performance**:
  - API response times
  - WebSocket latency
  - Database query time
  
- **Business**:
  - Active emergencies
  - Response times
  - Notification delivery rate
  - User engagement

- **Infrastructure**:
  - CPU/Memory usage
  - Network bandwidth
  - Database connections
  - Error rates

## Disaster Recovery

### Backup Strategy

- **Database**: Daily automated backups
- **Configurations**: Version controlled
- **User Data**: Encrypted backups
- **Logs**: 30-day retention

### Failover Plan

1. Primary server failure → Load balancer switches to backup
2. Database failure → Promote replica to primary
3. API failure → Circuit breaker pattern
4. Network failure → Offline mode in apps

---

This architecture is designed to be:
- **Scalable**: Handle growing user base
- **Reliable**: 99.9% uptime target
- **Secure**: Multi-layer security
- **Maintainable**: Modular design
- **Performant**: Real-time responsiveness
