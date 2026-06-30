import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Stored as a bcrypt hash, never in plain text.
    passwordHash: { type: String, required: true },
    name: { type: String, default: 'Demo User' },
  },
  { timestamps: true }
);

/** Hash a plain password. Kept on the model so the seed script and any
 *  future "register" route share one implementation. */
userSchema.statics.hashPassword = function (plain) {
  return bcrypt.hash(plain, 10);
};

/** Compare a plain password against the stored hash. */
userSchema.methods.verifyPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
