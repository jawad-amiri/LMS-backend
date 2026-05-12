import pool from "../config/db.js";

/**
 * Service for uploading a file to acourse
 */
export const uploadCourseFileService = async (teacherId, courseId, sectionId, file) => {
    const insertQuery = `
         INSERT INTO course_files
        (course_id, section_id, file_name, stored_name,
         file_url, file_size, mime_type, uploaded_by)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING *`;
    const { rows } = await pool.query(insertQuery, [
        courseId,
        sectionId,
        file.originalname,
        file.filename,
        file.url,
        file.size,
        file.mimetype,
        teacherId
    ]);

    return rows[0];
};

/**
 * service for downloading a file from a course
 */
export const downloadCourseFileService = async (userId, fileId) => {
    const query = `
        SELECT cf.*, e.user_id
        FROM course_files cf
        JOIN enrollments e
        ON e.course_id = cf.course_id
        WHERE cf.id = $1
        AND e.user_id = $2`;
    
    const { rows } = await pool.query(query, [fileId, userId]);

    if (rows.length === 0) {
        throw new Error('Unauthrozied');
    };

    //Insert downlaod record
    await pool.query(`
        INSERT INTO file_downloads (user_id, file_id)
        VALUES ($1,$2)
        ON CONFLICT DO NOTHING`,
    [userId, fileId]);

    return rows[0];
};