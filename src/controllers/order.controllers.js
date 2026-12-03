
import * as orderService from "../services/order.services.js";
import ApiResponse from "../utils/ApiResponse.utils.js"


export const checkOut =async(req,res,next)=>{
    const result = await orderService.checkOut(req);

    return res.status(201).json(new ApiResponse(
        201,
        "Order placed",
        result
    ));

};


export const getOrderHistory = async(req,res,next)=>{
     
    const order_history = await orderService.getOrderHistory(req);

     return res.status(200).json(new ApiResponse(
        200,
        "Order History",
        {history:order_history}
     ));

};


export const getOrderHistoryById = async(req,res,next)=>{

    const result = await orderService.getOrderHistoryById(req);

    return res.status(200).json(new ApiResponse(
        200,
        "Order history",
        {history:result}
    ));
}

