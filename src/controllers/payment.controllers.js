import * as paymentService from "../services/payment.services.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import { validate as isValidUUID } from "uuid";
import ApiError from "../utils/errorClass.utils.js";


export const simulatePayment = async (req, res, next) => {

    const user_id = req.user?.id;

    const { payment_id } = req.params;

    if (!isValidUUID(payment_id)) {
        throw new ApiError(
            400,
            "invalid uuid format"
        )
    }

    const payment_status = req.body.status;

    const result = await paymentService.simulatePayment(user_id, payment_id, payment_status);
    return res.status(200).json(new ApiResponse(
        200,
        "Payment status",
        result
    ))
};


export const retryPayment = async(req,res,next)=>{

    const user_id = req.user?.id;

    const {order_id} = req.params;

    if(!isValidUUID(order_id)){
        throw new ApiError(
            400,
            "Invalid order id Format"
        )
    }

    const result = await paymentService.retryPayment(user_id,order_id);

    return res.status(200).json(new ApiResponse(
        200,
        "payment status changes",
        result
    ));

}