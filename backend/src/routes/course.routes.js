import express from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import roleMiddleware from '../middlewares/role.middleware.js';
import {
    createCourse,
    updateCourse,
    getAllCourses,
    getCourseById,
    getCourseDashboard,
    deleteCourse
} from "../controllers/course.controller.js";
import {
    createCourseValidator,
    updateCourseValidator
} from "../validators/course.validator.js";
import { validationResult } from 'express-validator';

const router = express.Router();

// MiddleWare for handling validation errors
const handleValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res
            .status(400)
            .json({
                success: false,
                errors: errors.array()
            });
    }

    next();
}

/** 
* GET /api/courses
* student + teacher
*/
router.get(
    '/',
    authMiddleware,
    roleMiddleware("admin",'student', 'teacher'),
    getAllCourses
);

/** 
* GET /api/courses/:id
* student + teacher
*/
router.get(
    '/:id',
    authMiddleware,
    roleMiddleware("admin", 'student', 'teacher'),
    getCourseById
);

/**
 * GET /api/courses/:id/dashboard
 * student only
 */
router.get(
    "/:courseId/dashboard",
    authMiddleware,
    roleMiddleware("student"),
    getCourseDashboard  
);

/**
 * POST api/courses
 * (teacher + admin) only
 */
router.post(
    '/',
    authMiddleware,
    roleMiddleware('admin','teacher'),
    createCourseValidator,
    handleValidation,
    createCourse
);

/**
 * PUT /api/courses/:id
 * (teacher + admin) only
 */
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "teacher"),
    updateCourseValidator,
    handleValidation,
    updateCourse
);

/**
 * DELETE /api/courses/:id
 * admin only
 */
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteCourse
);

export default router;