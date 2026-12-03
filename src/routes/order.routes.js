import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {validate} from "../middleware/validate.middleware.js";
import { checkOutSchema } from "../validators/order.validators.js";
import { checkOut, getOrderHistory, getOrderHistoryById } from "../controllers/order.controllers.js";

const orderRouter = express.Router();


orderRouter.post(
    '/',
    authMiddleware,
    validate(checkOutSchema),
    checkOut
);

orderRouter.get(
    '/',
    authMiddleware,
    getOrderHistory
);

orderRouter.get(
    '/:orderId',
    authMiddleware,
    getOrderHistoryById
)

export default orderRouter