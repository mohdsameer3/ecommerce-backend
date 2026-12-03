import ApiError from "../utils/errorClass.utils.js";



export const authorizationMiddleware =(...allowedRoles)=> (req,res,next)=>{
    try {

        if(!req.user){
            throw new ApiError(401, "Authentication required");
        } 

        if(!allowedRoles.includes(req.user.role)){
            throw new ApiError(
                403,
                "You do not have permission to perform this action"
            );
        }

        next()
    } catch (error) {
        next(error)
    }
}