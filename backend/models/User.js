import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["user", "hospital"],
    default: "user"
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0] // Default to 0,0 or null if you prefer, but 0,0 keeps it as valid GeoJSON
    }
  }
}, { timestamps: true });

userSchema.index({ location: "2dsphere" });

const User = mongoose.model("User", userSchema);

export default User;