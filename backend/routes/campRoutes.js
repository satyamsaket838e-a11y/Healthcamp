import express from "express";
import {
  createCamp,
  getNearestCamps,
  getCampById,
  getHospitalCamps,
  cancelCamp,
  deleteCamp
} from "../controllers/campController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ── Specific named paths MUST come before /:id wildcard ──────────────────────

// Create
router.post("/",               protect, authorize("hospital"), upload.single("poster"), createCamp);

// Named GET routes (before /:id)
router.get("/nearest",         getNearestCamps);
router.get("/hospital",        protect, authorize("hospital"), getHospitalCamps);

// Mutating routes on a specific camp
router.patch("/:id/cancel",   protect, authorize("hospital"), cancelCamp);
router.delete("/:id",         protect, authorize("hospital"), deleteCamp);

// Wildcard LAST — catches /api/camps/:id for public camp detail
router.get("/:id",             getCampById);

export default router;
