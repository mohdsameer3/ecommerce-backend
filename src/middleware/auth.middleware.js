import ApiError from "../utils/errorClass.utils.js"
import jwt from "jsonwebtoken"
import pool from "../config/pool.config.js"

export const authMiddleware = async(req,res,next)=>{
    try {
        const token =
    req.cookies?.token ||
    req.headers.authorization?.startsWith("Bearer ")
        ? req.cookies?.token || req.headers.authorization.split(" ")[1]
        : null;
        

        if(!token){
            throw new ApiError(
                401,
                "Access denied. Please login first."

            );
        }

        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        const user = await pool.query(
            `select id,name,email,role from users where id=$1`,[decoded.id]
        );

        if (user.rowCount===0) {
            throw new ApiError(
                401,
                "The user belonging to this token no longer exists."
            );
        }

        req.user = user.rows[0];

        next();

    } catch (error) {
        next(error)
    }
}