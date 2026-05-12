import express from "express";
import { upload } from "../config/multer.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import { uploadCourseFile, downloadCourseFile } from "../controllers/file.controller.js";

const router = express.Router();

/**
 * POST api/file/upload
 * uploading file for a course(tacher only)
 */
router.post(
    "/:courseId/sections/:sectionId",
    authMiddleware,
    roleMiddleware("teacher"),
    upload.single("file"),
    uploadCourseFile
);

/**
 * GET api/file/download/:fileId
 * Geting a file from a course(enrolled student only)
 */
router.get(
    "download/:fileId",
    authMiddleware,
    roleMiddleware("student"),
    downloadCourseFile
);

export default router;