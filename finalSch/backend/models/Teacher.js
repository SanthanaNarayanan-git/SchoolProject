const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  teacherId: String,
  name: String,
  mobile: String,
  email: String,
  homeAddress: String,
  emailVerified: { type: Boolean, default: false },
  emailVerificationCode: String,
});

module.exports = mongoose.model('Teacher', teacherSchema);
