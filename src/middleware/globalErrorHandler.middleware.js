import { mapDatabaseError } from "../utils/databaseErrorMapper.utils.js";

export const globalErrorHandlerMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Invalid data provided";
    }
    else if(err.name === "JsonWebTokenError" || err.name === "TokenExpiredError"){
        statusCode = 401;
        message = "Invalid token"
    }

    else {
        const mappedError = mapDatabaseError(err);
        
        if(mappedError){
            statusCode = mappedError.statusCode;
            message = mappedError.message;
        }
    }

     if (statusCode >= 500) {
        console.error(err);
        message = 'Internal Server Error';
    }
    
    return res.status(statusCode).json({
        success:false,
        message
    });

};