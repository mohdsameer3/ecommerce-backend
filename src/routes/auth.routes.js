import express from "express";
import { validate } from "../middleware/validate.middleware.js";
import { loginSchema, signupSchema } from "../validators/auth.validators.js";
import { login, logout, signUp } from "../controllers/auth.controllers.js";

const authRouter = express.Router();


authRouter.post(
    '/signup',
    validate(signupSchema),
    signUp
);



authRouter.post(
    '/login',
    validate(loginSchema),
    login
);

authRouter.post(
    "/logout",
     logout
);

export default authRouter;