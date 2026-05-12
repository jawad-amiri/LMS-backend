import { enrollService, getMyEnrollmentsService } from "../services/enrollment.service.js";
import { sendResponse } from "../utils/response.js";

export const enrollInCourse = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { course_id } = req.body;

        await enrollService(userId, course_id);

        sendResponse(res, 201, "Enrolled successfully");
    } catch (error) {
        next(error);
    }
};

export const getMyEnrollments = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const enrollments = await getMyEnrollmentsService(userId);

        sendResponse(res, 200, "Data fetched successfully", enrollments);
    } catch (error) {
        next(error);
    }
};