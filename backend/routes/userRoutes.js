import express from "express";
import { updateLocation, getMe } from "../controllers/userController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.put("/location", protect, authorize("user"), updateLocation);
router.get("/me", protect, getMe);

export default router;
