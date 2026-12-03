import * as orderManagementRepository from "../repository/orderManagement.repositoy.js";




export const getAllOrders = async(limit,page,queryList)=>{

    const result = await orderManagementRepository.getAllOrders(limit,page,queryList);
    return result;
};


export const getIndividualOrder = async(order_id)=>{
    const result = await orderManagementRepository.getIndividualOrder(order_id);

    return result;
};



export const dispatchOrder = async(order_id)=>{
    console.log("service")
    const result = await orderManagementRepository.dispatchOrder(order_id);

    return result;
}




export const deliverOrder = async(order_id)=>{
    const result = await orderManagementRepository.deliverOrder(order_id);

    return result;
}
