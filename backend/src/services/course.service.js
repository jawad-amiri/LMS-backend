import pool from "../config/db.js";
import { recalculateCourseProgress } from "../services/progress.service.js";

/**
 *  Create course (teacher)
 */
export const createCourseService = async (data, teacherId) => {
    const {
        title,
        description,
        category,
        level,
        prerequisite_course_id
    } = data;

    const query = `INSERT INTO courses 
    (title, description, category, "level", prerequisite_course_id, teacher_id)
    VALUES ($1, $2, $3, $4, $5, $6)`;

    await pool.query(query, [
        title.trim(),
        description,
        category.trim(),
        level,
        prerequisite_course_id || null,
        teacherId
    ]);
}

/**
 *  Update course
 */
export const updateCourseService = async (courseId, data) => {
    try {
        const {
            title,
            description,
            category,
            level,
            prerequisite_course_id
        } = data;

        const query = `
        UPDATE courses
        SET title=$1,
            description=$2,
            category=$3,
            level=$4,
            prerequisite_course_id=$5,
            updated_at=NOW()
        WHERE id=$6 RETURNING *
        `;

        const { rows } = await pool.query(query, [
            title,
            description,
            category,
            level,
            prerequisite_course_id,
            courseId
        ]);

        if (rows.length === 0) {
            const course = null;
            return course;
        } else {
            const course = rows[0];
            return course
        }

    } catch (error) {
        throw error;
    }
}


/**
* Get all courses
*/
export const getAllCoursesService = async () => {
    const query = `
    SELECT * FROM courses c
    JOIN users u ON c.teacher_id = u.id
    WHERE c.status = 'active'
    ORDER BY c.created_at DESC
  `;

    const { rows } = await pool.query(query);
    return rows;
}

/**
 * Get single course
 */
export const getCourseByIdService = async (courseId) => {
    const { rows } = await pool.query(
        `SELECT * FROM courses WHERE id = $1`,
        [courseId]
    );

    return rows[0];
};

/**
 * Dashboard for a course enrolled with a student
 */
export const getCourseDashboardService = async (userId, courseId) => {
    const query = `
        SELECT
            COUNT(v.id) AS "totalVideos",
            COUNT(vw.id) AS "watchedVideos",
            CASE
                WHEN COUNT(v.id) > 0 AND COUNT(v.id) = COUNT(vw.id)
                THEN true
                ELSE false
            END AS "isCompleted"
        FROM course_videos v
        LEFT JOIN video_watches vw
            ON v.id = vw.video_id
            AND vw.user_id = $1
        WHERE v.course_id = $2
    `;
    const { rows } = await pool.query(query, [userId, courseId]);

     const progressQuery = `
        SELECT progress_percent FROM progress
        WHERE user_id = $1 AND course_id = $2
    `;

    const progressResult = await pool.query(progressQuery, [userId, courseId]);

    const progress =
        progressResult.rows.length > 0
            ? progressResult.rows[0].progress_percent
            : 0;

    return {
        totalVideos:  rows[0].totalVideos,
        watchedVideos: rows[0].watchedVideos,
        isCompleted: rows[0].isCompleted,
        Progress: progress
    };
};

/**
 * Delete course
 */
export const deleteCourseService = async (courseId) => {
    const query = `
    DELETE FROM courses WHERE id = $1
    `;

    await pool.query(query, [courseId]);
}