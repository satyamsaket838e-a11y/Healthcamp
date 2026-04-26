import Camp from "../models/Camp.js";
import Registration from "../models/Registration.js";

// ── Helper: derive display status from stored + date ─────────────────────────
function deriveStatus(camp) {
  if (camp.campStatus === "cancelled") return "cancelled";
  const now = new Date();
  if (now < new Date(camp.startDate)) return "upcoming";
  if (now > new Date(camp.endDate))   return "completed";
  return "active";
}

// ── Helper: enrich a camp doc with status + registration stats ───────────────
async function enrichCamp(camp) {
  const [total, cancelled, rescheduled] = await Promise.all([
    Registration.countDocuments({ camp: camp._id }),
    Registration.countDocuments({ camp: camp._id, status: "cancelled" }),
    Registration.countDocuments({
      camp: camp._id,
      $expr: { $gt: [{ $subtract: ["$updatedAt", "$createdAt"] }, 5000] }
    })
  ]);
  const c = camp.toObject ? camp.toObject() : { ...camp };
  return {
    ...c,
    status: deriveStatus(c),
    totalRegistrations: total,
    cancelledCount:     cancelled,
    rescheduledCount:   rescheduled
  };
}

// @desc    Create a new camp
// @route   POST /api/camps
// @access  Private/Hospital
export const createCamp = async (req, res) => {
  try {
    const { name, description, startDate, endDate, startTime, endTime, services, longitude, latitude } = req.body;

    if (!longitude || !latitude)
      return res.status(400).json({ success: false, message: "Please provide longitude and latitude." });

    const posterUrl = req.file?.path || "";

    const parsedServices = typeof services === "string"
      ? services.split(",").map(s => s.trim()).filter(Boolean)
      : (services || []);

    const camp = await Camp.create({
      hospital: req.user._id,
      name, description, startDate, endDate, startTime, endTime,
      services: parsedServices,
      poster: posterUrl,
      location: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] }
    });

    res.status(201).json({ success: true, data: camp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get nearest camps — only active / upcoming (not cancelled / completed)
// @route   GET /api/camps/nearest
// @access  Public
export const getNearestCamps = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 50000 } = req.query;
    if (!longitude || !latitude)
      return res.status(400).json({ success: false, message: "Please provide longitude and latitude." });

    const now = new Date();

    const camps = await Camp.find({
      campStatus: "scheduled",  // not manually cancelled
      endDate:   { $gte: now }, // not completed
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).populate("hospital", "name email").lean();

    // Attach display status (upcoming / active only at this point)
    const enriched = camps.map(c => ({ ...c, status: deriveStatus(c) }));

    res.status(200).json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get camp by ID
// @route   GET /api/camps/:id
// @access  Public
export const getCampById = async (req, res) => {
  try {
    const camp = await Camp.findById(req.params.id).populate("hospital", "name email");
    if (!camp) return res.status(404).json({ success: false, message: "Camp not found." });
    res.status(200).json({ success: true, data: { ...camp.toObject(), status: deriveStatus(camp) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all camps for logged-in hospital (all statuses, enriched)
// @route   GET /api/camps/hospital
// @access  Private/Hospital
export const getHospitalCamps = async (req, res) => {
  try {
    const camps = await Camp.find({ hospital: req.user._id }).sort({ createdAt: -1 });
    const enriched = await Promise.all(camps.map(enrichCamp));
    res.status(200).json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel a camp (soft-delete — marks as cancelled, notifies users)
// @route   PATCH /api/camps/:id/cancel
// @access  Private/Hospital
export const cancelCamp = async (req, res) => {
  try {
    const camp = await Camp.findById(req.params.id);
    if (!camp) return res.status(404).json({ success: false, message: "Camp not found." });
    if (camp.hospital.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized." });
    if (camp.campStatus === "cancelled")
      return res.status(400).json({ success: false, message: "Camp is already cancelled." });

    camp.campStatus = "cancelled";
    await camp.save();

    // Also mark all active registrations for this camp as cancelled
    await Registration.updateMany(
      { camp: camp._id, status: "registered" },
      { $set: { status: "cancelled" } }
    );

    res.status(200).json({ success: true, message: "Camp cancelled and all active registrations updated." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a camp permanently
// @route   DELETE /api/camps/:id
// @access  Private/Hospital
export const deleteCamp = async (req, res) => {
  try {
    const camp = await Camp.findById(req.params.id);
    if (!camp) return res.status(404).json({ success: false, message: "Camp not found." });
    if (camp.hospital.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized." });

    // Delete all registrations for this camp, then delete the camp
    await Registration.deleteMany({ camp: camp._id });
    await Camp.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Camp and all its registrations deleted." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
