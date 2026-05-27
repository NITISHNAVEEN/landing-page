const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String, trim: true },
  catalogueSent: { type: Boolean, default: false },
  welcomeSent: { type: Boolean, default: false },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
  isDeleted: { type: Boolean, default: false }
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Soft delete
userSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  this.email = `deleted_${Date.now()}_${this.email}`;
  this.name = 'Deleted User';
  this.phone = '';
  await this.save();
};

module.exports = mongoose.model('User', userSchema);
