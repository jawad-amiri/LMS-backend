import { sendResponse } from "../utils/response.js";
import {
    uploadCourseFileService,
    downloadCourseFileService
} from "../services/file.service.js";

/**
 * controller for uploading file to a course
 */
export const uploadCourseFile = async (req, res, next) => {
    try {
        const teacherId = req.user.id;
        const { courseId, sectionId } = req.params;  
        const upload = req.file;
        if (upload) {
            sendResponse(res, 403, "No file uploaded");
        }

        const file = await uploadCourseFileService(teacherId, courseId, sectionId, upload);

        sendResponse(res, 200, "File uploaded successfully", upload);
    } catch (error) {
        if (error.code === "23505") {
            throw new Error("File with same name already exists in this section");
        }
        next(error);
    }
};
export const downloadCourseFile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { fileId } = req.params;

        const files = await downloadCourseFileService(userId, fileId);
        sendResponse(res, 200, "File downloaded successfully", files);
    } catch (error) {
        next(error);
    }
};