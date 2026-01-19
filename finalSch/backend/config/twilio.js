const twilio = require('twilio');

// Twilio configuration
const accountSid = 'AC17f1b400e3df7f2a16fbe187ad2daad8';
const authToken = '79a274a82a554dbd75d978d50f41f86b';
const twilioPhoneNumber = '+19789935456';

// Initialize Twilio client
const client = twilio(accountSid, authToken);

module.exports = {
  client,
  twilioPhoneNumber,
  accountSid,
  authToken
};
