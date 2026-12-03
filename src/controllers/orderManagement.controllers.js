import * as orderManagementService from "../services/orderManagement.services.js"
import ApiResponse from "../utils/ApiResponse.utils.js";
import ApiError from "../utils/errorClass.utils.js";
import {validate as isValidUUID} from "uuid"

export const getAllOrders = async (req, res, next) => {


    const limit = req.query.limit === undefined
        ? 20 :
        Number(req.query.limit);

    const page = req.query.page === undefined
        ? 1
        : Number(req.query.page);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw new ApiError(400, "Limit must be an integer between 1 and 100");
    }

    if (!Number.isInteger(page) || page < 1) {
        throw new ApiError(400, "Page must be a positive integer");
    }

    const queryList = {};
    if(req.query.order_status!==undefined) 
        queryList.order_status = req.query.order_status;

    if(req.query.payment_status!==undefined)
        queryList.payment_status = req.query.payment_status;

    if(req.query.payment_type!==undefined)
        queryList.payment_type = req.query.payment_type;



    const result = await orderManagementService.getAllOrders(limit,page,queryList);
    return res.status(200).json(new ApiResponse(
        200,
        "order list",
        result
    ))

};


export const getIndividualOrder = async(req,res,next)=>{
    const {order_id} = req.params;

    if(!isValidUUID(order_id)){
        throw new ApiError(
            400,
            "Invalid uuid format"
        )
    }

    const result = await orderManagementService.getIndividualOrder(order_id);

    return res.status(200).json(new ApiResponse(
        200,
        "Order Items",
        result
    ));
};



export const dispatchOrder = async(req,res,next)=>{
    const {order_id} = req.params;


    console.log(order_id)

    if(!isValidUUID(order_id)){
        throw new ApiError(
            400,
            "Invalid UUID format"
        )
    }

    const result = await orderManagementService.dispatchOrder(order_id);

    return res.status(200).json(new ApiResponse(
        200,
        "Status Updated ",
        result
    ));


};



export const deliverOrder = async(order_id)=>{
    const result = await orderManagementService.deliverOrder(order_id);

    return res.status(200).json(new ApiResponse(
        200,
        "Order Delivered Successfully",
        result
    ))
}





