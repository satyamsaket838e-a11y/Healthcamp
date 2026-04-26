import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  camp: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Camp",
    required: true
  },
  selectedDate: {
    type: String,     // "YYYY-MM-DD" — the specific day the user chose to attend
    required: true
  },
  status: {
    type: String,
    enum: ["registered", "completed", "cancelled"],
    default: "registered"
  }
}, { timestamps: true });

// A user can only register ONCE per camp per day
registrationSchema.index({ user: 1, camp: 1, selectedDate: 1 }, { unique: true });

// But can have multiple registrations to the same camp on different days
// (helpful if they reschedule)

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;
