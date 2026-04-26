import mongoose from "mongoose";

const campSchema = new mongoose.Schema({
  hospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  poster: {
    type: String, // Cloudinary URL
    default: ""
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  services: [{
    type: String,
    trim: true
  }],
  // Manually set by hospital — "cancelled" overrides date-based status
  campStatus: {
    type: String,
    enum: ["scheduled", "cancelled"],
    default: "scheduled",
    index: true            // fast filter queries
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
      default: "Point"
    },
    coordinates: {
      type: [Number],      // [longitude, latitude]
      required: true
    }
  }
}, { timestamps: true });

// Geospatial index
campSchema.index({ location: "2dsphere" });

// Compound index for common hospital queries
campSchema.index({ hospital: 1, campStatus: 1, startDate: -1 });

const Camp = mongoose.model("Camp", campSchema);

export default Camp;
