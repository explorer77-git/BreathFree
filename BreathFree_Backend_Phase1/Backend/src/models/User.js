const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    dateJoined: { type: Date, default: Date.now },
    profile: {
      phone: { type: String, trim: true, maxlength: 30 },
      dateOfBirth: { type: Date },
      sex: { type: String, enum: ['male', 'female', 'prefer_not_to_say'] },
    },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('User', userSchema);
