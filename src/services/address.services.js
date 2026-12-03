import * as addressRepository from "../repository/address.repository.js";
import { validate as isValidUUID } from "uuid";
import ApiError from "../utils/errorClass.utils.js";

export const addAddress = async(user_id,body)=>{
    

    const {
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country,
        phone_number

    } = body;

    const result = await addressRepository.addAddress(
        user_id,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country,
        phone_number
    );

    return result


};


export const getAddresses = async(user_id)=>{
   
    const addAddress = await addressRepository.getAddresses(user_id);
    return addAddress;
};


export const deleteAddress = async(address_id,user_id)=>{

    if(!isValidUUID(address_id)){
        throw new ApiError(
            400,
            "Invalid address ID format"
        )
    }
    const result = await addressRepository.deleteAddress(address_id,user_id);

    return result;
}