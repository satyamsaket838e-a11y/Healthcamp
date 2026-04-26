import express from "express";
import {
  registerForCamp,
  getUserRegistrations,
  cancelRegistration,
  rescheduleRegistration,
  checkCampRegistration,
  getCampRegistrations,
  getCampAnalytics
} from "../controllers/registrationController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// User routes
router.post("/:campId",              protect, authorize("user"),     registerForCamp);
router.get("/my",                    protect, authorize("user"),     getUserRegistrations);
router.get("/camp-check/:campId",    protect, authorize("user"),     checkCampRegistration);
router.delete("/:id",               protect, authorize("user"),     cancelRegistration);
router.patch("/:id",                protect, authorize("user"),     rescheduleRegistration);

// Hospital routes
router.get("/camp/:campId/analytics", protect, authorize("hospital"), getCampAnalytics);
router.get("/camp/:campId",           protect, authorize("hospital"), getCampRegistrations);

export default router;
