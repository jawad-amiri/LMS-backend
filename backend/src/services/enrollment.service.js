import pool from "../config/db.js";

export const enrollService = async (userId, courseId) => {
    if (!courseId) {
        throw new Error("Cours ID is required");
    }

    const query = `
    INSERT INTO enrollments (user_id, course_id)
    VALUES ($1, $2)
    `;

    await pool.query(query, [userId, courseId]);
};

export const getMyEnrollmentsService = async (userId) => {
    const query = `
    SELECT
      c.id,
      c.title,
      c.category,
      c."level",
      e.enrolled_at
    FROM enrollments e
    JOIN courses c ON e.course_id = c.id
    WHERE e.user_id = $1
    ORDER BY e.enrolled_at DESC
    `;
    const { rows } = await pool.query(query, [userId]);
    return rows;
}