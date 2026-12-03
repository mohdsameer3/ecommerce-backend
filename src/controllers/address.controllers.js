import * as addressService from "../services/address.services.js"
import ApiResponse from "../utils/ApiResponse.utils.js"

export const addAddress = async(req,res,next)=>{

    const user_id = req.user.id;

    const result = await addressService.addAddress(user_id,req.body);

    return res.status(201).json(new ApiResponse(
        201,
        "Address added successfully",
        {address:result}
    ));

 };

export const getAddresses = async(req,res,next)=>{
    
    const user_id = req.user.id;

    const addresses = await addressService.getAddresses(user_id);

    return res.status(200).json(new ApiResponse(
        200,
        "Address",
        {addresses}
    ))
};

export const deleteAddress = async(req,res,next)=>{
    const {address_id} = req.params;
    const user_id = req.user.id;

    const result = await addressService.deleteAddress(address_id,user_id);

    return res.status(200).json(new ApiResponse(
        200,
        "Address Deleted Successfully",
        {address:result}
    ))
}