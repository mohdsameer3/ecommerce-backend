import * as authService from "../services/auth.services.js"
import ApiResponse from "../utils/ApiResponse.utils.js"



export const signUp = async (req, res, next) => {

    const result = await authService.signUp(req.body)

    return res.status(201).json(new ApiResponse(
        201,
        "Signup successful",
        { result }
    ));
};

export const login = async (req, res, next) => {
    const { user, token } = await authService.login(req.body);

    return res
        .status(200)
        .cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 2 * 60 * 60 * 1000
        })
        .json(
            new ApiResponse(200, "Login successfully", { user })
        );
};

export const logout = async (req, res, next) => {
    await authService.logout();

    return res
        .clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        })
        .status(200)
        .json(
            new ApiResponse(200, "Logout successfully")
        );
};