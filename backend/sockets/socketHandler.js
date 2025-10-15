const Emergency = require('../models/Emergency');
const Ambulance = require('../models/Ambulance');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`✅ Client connected: ${socket.id}`);

    // Join emergency room
    socket.on('join:emergency', (emergencyId) => {
      socket.join(`emergency:${emergencyId}`);
      console.log(`Socket ${socket.id} joined emergency room: ${emergencyId}`);
    });

    // Join police room
    socket.on('join:police', (officerId) => {
      socket.join(`police:${officerId}`);
      console.log(`Socket ${socket.id} joined police room: ${officerId}`);
    });

    // Join driver room
    socket.on('join:driver', (driverId) => {
      socket.join(`driver:${driverId}`);
      console.log(`Socket ${socket.id} joined driver room: ${driverId}`);
    });

    // Real-time ambulance location update
    socket.on('ambulance:location:update', async (data) => {
      try {
        const { emergencyId, location, speed, heading } = data;

        // Broadcast to all subscribed clients
        io.to(`emergency:${emergencyId}`).emit('ambulance:location', {
          emergencyId,
          location,
          speed,
          heading,
          timestamp: new Date()
        });

        // Update database
        const emergency = await Emergency.findById(emergencyId);
        if (emergency) {
          const ambulance = await Ambulance.findById(emergency.ambulance);
          if (ambulance) {
            ambulance.currentLocation = {
              type: 'Point',
              coordinates: location
            };
            ambulance.speed = speed;
            ambulance.heading = heading;
            await ambulance.save();
          }
        }
      } catch (error) {
        console.error('Location update error:', error);
      }
    });

    // Police response
    socket.on('police:response', (data) => {
      const { emergencyId, action, location } = data;
      
      io.to(`emergency:${emergencyId}`).emit('police:action', {
        action,
        location,
        timestamp: new Date()
      });
    });

    // Driver acknowledgment
    socket.on('driver:acknowledge', (data) => {
      const { emergencyId, driverId } = data;
      
      io.to(`emergency:${emergencyId}`).emit('driver:acknowledged', {
        driverId,
        timestamp: new Date()
      });
    });

    // Traffic light status update
    socket.on('traffic:update', (data) => {
      const { emergencyId, intersectionId, status } = data;
      
      io.to(`emergency:${emergencyId}`).emit('traffic:status', {
        intersectionId,
        status,
        timestamp: new Date()
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });

  console.log('🔌 Socket.IO initialized');
};
