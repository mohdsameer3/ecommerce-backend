import * as paymentRepository from "../repository/payment.reposiotry.js";

import ApiError from "../utils/errorClass.utils.js";


export const simulatePayment = async(user_id,payment_id,payment_status)=>{


    const result = await paymentRepository.simulatePayment(user_id,payment_id,payment_status);

    return result;
};


export const retryPayment = async(user_id,order_id)=>{
    const result = await paymentRepository.retryPayment(user_id,order_id);

    return result;
}