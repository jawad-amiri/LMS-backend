import multer from "multer";
import path from "path";
// Allowed file typess
const allowedMimeTypes = [
    "application/pdf",
    "application/zip",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.ms-powerpoint"

]

//Storage config
const storage = multer.diskStorage({
    destination: (req, res, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + file.orginalname.replace(/\s+/g,"_");
        cb(null, uniqueName);
    }
});

// File filter (TYPE VALIDATION)
const fileFilter = (req, res, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        cd(null, true);
    } else {
        cb(new Error("Invalid file type. Only PDF, ZIP, DOC, DOCX, PPT allowed."));
    }
};

// Multer instance
export const upload = multer({
    storage,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20MB
    },
    fileFilter
});
