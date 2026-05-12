import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import { enrollInCourse, getMyEnrollments } from "../controllers/enrollment.controller.js";

const router = express.Router();

/**
 * POST api/enrollments
 * student only
 */
router.post(
    "/",
    authMiddleware,
    roleMiddleware("student"),
    enrollInCourse
);

/**
 * GET /api/enrollments/my
 * student only
 */
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("student"),
    getMyEnrollments
);

export default router;