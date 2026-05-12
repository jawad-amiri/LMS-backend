import { body } from "express-validator";

export const registerValidator = [
    body("full_name").not().isEmpty().withMessage("Full name is required"),

    body("email").isEmail().withMessage("Please enter a valid email"),

    body("password").isLength({ min: 6 }).withMessage("Password must be atleast 6 characters"),

    body("role").optional().isIn(["student", "teacher", "admin"]).withMessage("Invalid role"),
];

export const loginValidator = [
    body("email").isEmail().withMessage("Please enter a valid email"),

    body("password").isLength({ min: 6 }).withMessage("Password must be atleast 6 characters"),
];