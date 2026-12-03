import express from "express";
import productRouter from "./routes/product.routes.js";
import adminRouter from "./routes/adminProduct.routes.js";
import authRouter from "./routes/auth.routes.js"
import cookieParser from "cookie-parser"
import { globalErrorHandlerMiddleware } from "./middleware/globalErrorHandler.middleware.js";
import addressRoute from "./routes/address.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import cors from "cors"
import paymentRouter from "./routes/payment.routes.js";
import orderManagementRouter from "./routes/orderManagement.routes.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(cors())

const PORT = process.env.PORT || 4000;



//* Health check route
app.get('/health',(req,res)=>{
    return res.status(200).json({
        message:"Server Running",
        status:"healthy"
    })
});



//* Admin routes
app.use(
    '/api/v1/admin/products',
     adminRouter
);

//*Customer routes
app.use(
    '/api/v1/products',
    productRouter
);

app.use(
    "/api/v1/users/addresses",
    addressRoute
);

app.use(
    "/api/v1/cart",
    cartRouter
)



//* Auth routes
app.use(
    '/api/v1/auth',
     authRouter
);

app.use(
    '/api/v1/orders',
     orderRouter
);

app.use(
    '/api/v1/payments',
    paymentRouter
);

app.use(
    '/api/v1/orderManagement',
    orderManagementRouter
)



app.use(globalErrorHandlerMiddleware);


export default app;