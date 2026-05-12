-- =========================
-- DATABASE
-- =========================
CREATE DATABASE lms_ai;

-- After Runing this query the queries bellow must be run
-- =========================
-- ROLES
-- =========================
CREATE TABLE
    roles (
        id SERIAL PRIMARY KEY,
        role_name VARCHAR(20) UNIQUE NOT NULL
    );

INSERT INTO
    roles (role_name)
VALUES
    ('student'),
    ('teacher'),
    ('admin'),
    ('super_admin');

-- Setting the super admin acount manuly
UPDATE users
SET
    role_id = (
        SELECT
            id
        FROM
            roles
        where
            role_name = 'super_admin'
    )
WHERE
    id = < user_id >;

-- =========================
-- USERS
-- =========================
CREATE TABLE
    users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE RESTRICT
    );

-- =========================
-- COURSES
-- =========================
CREATE TABLE
    courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        level VARCHAR(20) NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
        prerequisite_course_id INTEGER,
        teacher_id INTEGER NOT NULL,
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_prerequisite FOREIGN KEY (prerequisite_course_id) REFERENCES courses (id) ON DELETE SET NULL,
        CONSTRAINT fk_teacher FOREIGN KEY (teacher_id) REFERENCES users (id) ON DELETE CASCADE
    );

-- =========================
-- COURSES_SECTION
-- =========================
CREATE TABLE
    course_sections (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL,
        title VARCHAR(255) NOT NULL,
        position INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_section_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
    );

--  ==========================
-- Viedeo Section
-- ==========================
CREATE TABLE
    course_videos (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL,
        section_id INTEGER NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        video_type VARCHAR(20) DEFAULT 'url', -- 'url' | 'upload'
        video_path TEXT, -- local file
        video_url TEXT, -- external
        thumbnail_url TEXT,
        duration INTEGER NOT NULL, -- in seconds
        position INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_video_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
        CONSTRAINT fk_video_section FOREIGN KEY (section_id) REFERENCES course_sections (id) ON DELETE CASCADE
    );

-- =========================
-- Watch video Section
-- =========================
CREATE TABLE
    video_watches (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        video_id INTEGER NOT NULL,
        progress_seconds INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT FALSE,
        watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_watch_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_watch_video FOREIGN KEY (video_id) REFERENCES course_videos (id) ON DELETE CASCADE,
        CONSTRAINT unique_user_video UNIQUE (user_id, video_id)
    );

-- =========================
-- COURSE FILES section
-- =========================
CREATE TABLE
    course_files (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL,
        section_id INTEGER NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        stored_name VARCHAR(255) NOT NULL,
        file_url TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        mime_type VARCHAR(100),
        uploaded_by INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_file_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
        CONSTRAINT fk_file_section FOREIGN key (section_id) REFERENCES course_sections (id) ON DELETE CASCADE,
        CONSTRAINT fk_file_uploader FOREIGN key (uploaded_by) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT unique_file_per_section UNIQUE (section_id, file_name)
    );

-- =========================
-- file downloads section(downloaded files by students);
-- =========================
CREATE TABLE
    file_downloads (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        file_id INTEGER NOT NULL,
        downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_download_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_download_file FOREIGN KEY (file_id) REFERENCES course_files (id) ON DELETE CASCADE,
        CONSTRAINT unique_user_file UNIQUE (user_id, file_id)
    );

-- =========================
-- CERTIFICATES
-- =========================
CREATE TABLE
    certificates (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        certificate_code VARCHAR(100) UNIQUE,
        status VARCHAR(20) DEFAULT 'pending',
        approved_by INTEGER,
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_certificate_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_certificate_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
        CONSTRAINT fk_certificate_aprover FOREIGN KEY (approved_by) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT unique_user_course_certificate UNIQUE (user_id, course_id)
    );

CREATE INDEX idx_certificate_code ON certificates (certificate_code);

ALTER TABLE certificates
ADD COLUMN integrity_hash TEXT;

CREATE INDEX idx_integrity_hash ON cretificates (integrity_hash);

-- =========================
-- ENROLLMENTS
-- =========================
CREATE TABLE
    enrollments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_user_enroll FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_course_enroll FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
        CONSTRAINT unique_enrollment UNIQUE (user_id, course_id)
    );

-- =========================
-- PROGRESS
-- =========================
CREATE TABLE
    progress (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        progress_percent INTEGER NOT NULL CHECK (progress_percent BETWEEN 0 AND 100),
        manual_percent INTEGER DEFAULT 0,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_user_progress FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_course_progress FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
        CONSTRAINT unique_progress UNIQUE (user_id, course_id)
    );

ALTER TABLE progress
ADD COLUMN manual_percent INTEGER DEFAULT 0;

ALTER TABLE progress ADD CONSTRAINT unique_user_course_progress UNIQUE (user_id, course_id);

-- =========================
-- RULES (Rule-Based AI)
-- =========================
CREATE TABLE
    rules (
        id SERIAL PRIMARY KEY,
        condition_type VARCHAR(50) NOT NULL,
        condition_value VARCHAR(50) NOT NULL,
        action VARCHAR(100) NOT NULL,
        priority INTEGER NOT NULL
    );

-- =========================
-- Comments Section
-- =========================
CREATE TABLE
    comments (
        id SERIAL PRIMARY KEY,
        comment TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_user_comment FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_course_comment FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
    );

-- =========================
-- like Comments section
-- =========================
CREATE TABLE
    likeComments (
        id SERIAL PRIMARY KEY,
        comment_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_coment_liked FOREIGN KEY (comment_id) REFERENCES comments (id) ON DELETE CASCADE,
        CONSTRAINT fk_user_liked FOREIGN key (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT unique_user_comment UNIQUE (user_id, comment_id)
    );

CREATE INDEX idx_comment_likes_comment_id ON comment_likes (comment_id);

CREATE INDEX idx_comment_likes_user_id ON comment_likes (user_id);

-- =========================
-- like courses section
-- =========================
CREATE TABLE
    like_courses (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_course_liked FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
        CONSTRAINT fk_user_liked FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT unique_user_course UNIQUE (user_id, course_id)
    );

CREATE INDEX idx_like_courses_course_id ON like_courses (course_id);

CREATE INDEX idx_like_courses_user_id ON like_courses (user_id);