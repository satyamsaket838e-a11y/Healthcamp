import Registration from "../models/Registration.js";
import Camp from "../models/Camp.js";

// ─── Helper: generate all dates in range ─────────────────────────────────────
function generateDateRange(startDate, endDate) {
  const dates = [];
  const cur = new Date(startDate);
  const end = new Date(endDate);
  cur.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  while (cur <= end) {
    dates.push(cur.toISOString().split("T")[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

// ─── Helper: compute camp status ─────────────────────────────────────────────
function campStatus(camp) {
  const now = new Date();
  if (now < new Date(camp.startDate)) return "upcoming";
  if (now > new Date(camp.endDate))   return "completed";
  return "active";
}

// @desc    Register user for a specific date
// @route   POST /api/registrations/:campId
// @access  Private/User
export const registerForCamp = async (req, res) => {
  try {
    const { campId } = req.params;
    const { selectedDate } = req.body;

    if (!selectedDate)
      return res.status(400).json({ success: false, message: "Please select a date to attend." });

    const camp = await Camp.findById(campId);
    if (!camp) return res.status(404).json({ success: false, message: "Camp not found." });

    const available = generateDateRange(camp.startDate, camp.endDate);
    if (!available.includes(selectedDate))
      return res.status(400).json({ success: false, message: "Selected date is not within the camp's schedule." });

    const existing = await Registration.findOne({ user: req.user._id, camp: campId, selectedDate });
    if (existing) {
      if (existing.status === "cancelled") {
        existing.status = "registered";
        await existing.save();
        return res.status(201).json({ success: true, data: existing });
      }
      return res.status(400).json({ success: false, message: "You are already registered for this camp on this date." });
    }

    const registration = await Registration.create({ user: req.user._id, camp: campId, selectedDate });
    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    if (error.code === 11000)
      return res.status(400).json({ success: false, message: "You are already registered for this camp on this date." });
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all registrations for current user
// @route   GET /api/registrations/my
// @access  Private/User
export const getUserRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id }).populate({
      path: "camp",
      populate: { path: "hospital", select: "name" }
    });
    res.status(200).json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel a registration (soft — sets status to "cancelled", keeps record)
// @route   DELETE /api/registrations/:id
// @access  Private/User
export const cancelRegistration = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: "Registration not found." });
    if (reg.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized." });
    if (reg.status === "cancelled")
      return res.status(400).json({ success: false, message: "Registration is already cancelled." });

    reg.status = "cancelled";
    await reg.save();
    res.status(200).json({ success: true, message: "Registration cancelled.", data: reg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reschedule (update selectedDate)
// @route   PATCH /api/registrations/:id
// @access  Private/User
export const rescheduleRegistration = async (req, res) => {
  try {
    const { selectedDate } = req.body;
    if (!selectedDate)
      return res.status(400).json({ success: false, message: "Please provide the new date." });

    const reg = await Registration.findById(req.params.id).populate("camp");
    if (!reg) return res.status(404).json({ success: false, message: "Registration not found." });
    if (reg.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized." });

    const available = generateDateRange(reg.camp.startDate, reg.camp.endDate);
    if (!available.includes(selectedDate))
      return res.status(400).json({ success: false, message: "Selected date is not within the camp's schedule." });

    const conflict = await Registration.findOne({
      user: req.user._id, camp: reg.camp._id, selectedDate, _id: { $ne: reg._id }
    });
    
    if (conflict) {
      if (conflict.status === "cancelled") {
        // If they had a cancelled registration on the target date, delete it to avoid unique index conflict
        await Registration.findByIdAndDelete(conflict._id);
      } else {
        return res.status(400).json({ success: false, message: "You already have a registration for that date." });
      }
    }

    reg.selectedDate = selectedDate;
    await reg.save();
    res.status(200).json({ success: true, data: reg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check user's registrations for a specific camp
// @route   GET /api/registrations/camp-check/:campId
// @access  Private/User
export const checkCampRegistration = async (req, res) => {
  try {
    const regs = await Registration.find({ user: req.user._id, camp: req.params.campId });
    res.status(200).json({ success: true, data: regs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all registrations for a specific camp (hospital)
// @route   GET /api/registrations/camp/:campId
// @access  Private/Hospital
export const getCampRegistrations = async (req, res) => {
  try {
    const camp = await Camp.findById(req.params.campId);
    if (!camp) return res.status(404).json({ success: false, message: "Camp not found." });
    if (camp.hospital.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized." });

    const registrations = await Registration.find({ camp: req.params.campId }).populate("user", "name email");
    res.status(200).json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get full camp analytics
// @route   GET /api/registrations/camp/:campId/analytics
// @access  Private/Hospital
export const getCampAnalytics = async (req, res) => {
  try {
    const campId = req.params.campId;

    const camp = await Camp.findById(campId);
    if (!camp) return res.status(404).json({ success: false, message: "Camp not found." });
    if (camp.hospital.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not authorized." });

    const allRegs = await Registration.find({ camp: campId }).populate("user", "name email");

    const totalRegistrations = allRegs.length;
    const cancelledCount     = allRegs.filter(r => r.status === "cancelled").length;
    const activeCount        = allRegs.filter(r => r.status === "registered").length;
    const completedCount     = allRegs.filter(r => r.status === "completed").length;

    // Rescheduled = docs updated meaningfully after creation
    const rescheduledCount = allRegs.filter(r => {
      return (new Date(r.updatedAt) - new Date(r.createdAt)) > 5000;
    }).length;

    // Per-date breakdown (exclude cancelled)
    const dateMap = {};
    allRegs
      .filter(r => r.status !== "cancelled")
      .forEach(r => {
        const d = r.selectedDate || new Date(r.createdAt).toISOString().split("T")[0];
        dateMap[d] = (dateMap[d] || 0) + 1;
      });

    const trendData = Object.keys(dateMap).sort().map(date => ({ date, count: dateMap[date] }));

    // Registrant list
    const registrants = allRegs.map(r => ({
      name:         r.user?.name  || "Unknown",
      email:        r.user?.email || "",
      selectedDate: r.selectedDate,
      status:       r.status
    }));

    res.status(200).json({
      success: true,
      campName:   camp.name,
      campStatus: campStatus(camp),
      startDate:  camp.startDate,
      endDate:    camp.endDate,
      totalRegistrations,
      activeCount,
      cancelledCount,
      completedCount,
      rescheduledCount,
      trendData,
      registrants
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
