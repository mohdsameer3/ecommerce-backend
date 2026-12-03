import express from "express";
import {authMiddleware} from "../middleware/auth.middleware.js"
import { authorizationMiddleware } from "../middleware/authorization.middleware.js";
import { deliverOrder, dispatchOrder, getAllOrders, getIndividualOrder } from "../controllers/orderManagement.controllers.js";
const orderManagementRouter = express.Router();

//*admin only Functionality
orderManagementRouter.use(authMiddleware);

orderManagementRouter.use(authorizationMiddleware("admin"))

orderManagementRouter.get(
    '/',
    getAllOrders
);


orderManagementRouter.get(
    '/:order_id',
    getIndividualOrder
);


orderManagementRouter.post(
    '/dispatch/:order_id',
     dispatchOrder
);


orderManagementRouter.post(
    '/delivery/:order_id',
    deliverOrder
);

export default orderManagementRouter;
