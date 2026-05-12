import pool from "../config/db.js";

export const recommendationService = async (userId) => {

    //Courese which student enrolled & got high progress
    const completedQuery = `
    SELECT c.category, c."level"
    FROM progress p
    JOIN courses c ON p.course_id = c.id
    WHERE p.user_id = $1 AND p.progress_percent >= 80
    `;

    const { rows: completed } = await pool.query(completedQuery, [userId]);

    if (completed.length === 0) {
        return []
    };

    const recommendations = [];

    for (const course of completed) {

        let nextLevel;

        if (course.level === "Beginner") {
            nextLevel = "Intermediate";
        } else if (course.level === "Intermediate") {
            nextLevel = "Advanced";
        } else continue;

        const recommendationQuery = `
        SELECT * FROM courses WHERE category = $1
        AND "level" = $2 AND id NOT IN (
        SELECT course_id FROM enrollments WHERE user_id = $3
        )`;

        const { rows } = await pool.query(
            recommendationQuery, [
            course.category,
            nextLevel,
            userId
        ]
        );

        recommendations.push(...rows);
    }

    return recommendations;
}