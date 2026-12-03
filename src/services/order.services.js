import * as orderRepository from "../repository/order.repository.js";
import { validate as isValidUUID} from "uuid";
import ApiError from "../utils/errorClass.utils.js";


export const checkOut = async(req)=>{
    const user_id = req.user?.id;
    const {address_id,payment_type} = req.body;

    if(!isValidUUID(address_id)) {
        throw new ApiError(
            400,
            "Invalid Address Id Format"
        )
    }
    const result = await orderRepository.checkOut(user_id,address_id,payment_type);

    return result;
    
};



export const getOrderHistory = async(req)=>{
   
    const result = await orderRepository.getOrderHistory(req.user.id);

    return result;
};


export const getOrderHistoryById = async(req)=>{
    const {orderId} = req.params;

    if(!isValidUUID(orderId)){
        throw new ApiError(
            400,
            "Invalid UUID Format"
        );
    }

    const user_id = req.user?.id;

    const result = await orderRepository.getOrderHistoryById(orderId,user_id);

    return result;


}