import expres from "express";
import {authMiddleware} from "../middleware/auth.middleware.js"
import {retryPayment, simulatePayment} from '../controllers/payment.controllers.js'
import { validate } from "../middleware/validate.middleware.js";
import { paymentStatusSchema } from "../validators/payment.validators.js";
const paymentRouter = expres.Router();

paymentRouter.post(
    '/:payment_id/simulate',
    validate(paymentStatusSchema),
    authMiddleware,
    simulatePayment
);


paymentRouter.post(
    '/:order_id/payments',
    authMiddleware,
    retryPayment
);




export default paymentRouter;