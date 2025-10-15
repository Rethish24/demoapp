const admin = require('firebase-admin');
const twilio = require('twilio');

// Initialize Firebase Admin (if credentials are provided)
let firebaseInitialized = false;

try {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      })
    });
    firebaseInitialized = true;
    console.log('✅ Firebase Admin initialized');
  }
} catch (error) {
  console.warn('⚠️  Firebase Admin not initialized:', error.message);
}

// Initialize Twilio (if credentials are provided)
let twilioClient = null;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log('✅ Twilio initialized');
  }
} catch (error) {
  console.warn('⚠️  Twilio not initialized:', error.message);
}

/**
 * Send push notification via Firebase Cloud Messaging
 */
async function sendPushNotification(fcmToken, notification) {
  try {
    if (!firebaseInitialized || !fcmToken) {
      console.log('📱 Mock push notification:', notification.title);
      return { success: true, mock: true };
    }

    const message = {
      notification: {
        title: notification.title,
        body: notification.body
      },
      data: notification.data || {},
      token: fcmToken
    };

    const response = await admin.messaging().send(message);
    console.log('✅ Push notification sent:', response);
    
    return { success: true, messageId: response };
  } catch (error) {
    console.error('❌ Push notification error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send SMS via Twilio
 */
async function sendSMS(phoneNumber, message) {
  try {
    if (!twilioClient) {
      console.log('📱 Mock SMS to', phoneNumber, ':', message);
      return { success: true, mock: true };
    }

    const response = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });

    console.log('✅ SMS sent:', response.sid);
    return { success: true, messageId: response.sid };
  } catch (error) {
    console.error('❌ SMS error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send WhatsApp message via Twilio
 */
async function sendWhatsApp(phoneNumber, message) {
  try {
    if (!twilioClient) {
      console.log('📱 Mock WhatsApp to', phoneNumber, ':', message);
      return { success: true, mock: true };
    }

    const response = await twilioClient.messages.create({
      body: message,
      from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
      to: `whatsapp:${phoneNumber}`
    });

    console.log('✅ WhatsApp sent:', response.sid);
    return { success: true, messageId: response.sid };
  } catch (error) {
    console.error('❌ WhatsApp error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send bulk notifications
 */
async function sendBulkNotifications(recipients, notification) {
  const promises = recipients.map(recipient => {
    if (recipient.fcmToken) {
      return sendPushNotification(recipient.fcmToken, notification);
    }
  });

  return await Promise.all(promises);
}

module.exports = {
  sendPushNotification,
  sendSMS,
  sendWhatsApp,
  sendBulkNotifications
};
