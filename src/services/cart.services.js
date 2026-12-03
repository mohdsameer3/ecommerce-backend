import * as cartRepository from "../repository/cart.repository.js";
import {validate as isValidUUID} from "uuid"
import ApiError from "../utils/errorClass.utils.js";


export const addToCart = async(req)=>{

    //*quantity of the product
    const {quantity} = req.body;

    //*authenticated user id
    const user_id = req.user?.id;

    //*product and variants id
    const {product_id,variant_id} = req.params;
    
    if(!isValidUUID(product_id) || !isValidUUID(variant_id)){
        throw new ApiError(
            400,
            "Invalid product_id or variant_id Format"
        );
    }


    const result = await cartRepository.addToCart(
        product_id,
        variant_id,
        user_id,
        quantity
    );

    return result;

};


export const getCartItems = async(req)=>{
    const user_id = req.user?.id;

    const cartItems = await cartRepository.getCartItems(user_id);


    const cartTotal = cartItems.reduce(
        (total, item) => total + Number(item.subtotal),
        0
    );
    return {
        cartItems,
        cartTotal
    }

};


export const updateCartItem =async(req)=>{
    const {cart_item_id} = req.params;

    if(!isValidUUID(cart_item_id)){
        throw new ApiError(
            400,
            "Invalid UUID Format"
        );
    }

    const user_id =req.user?.id;

    const {quantity} = req.body;

    const result = await cartRepository.updateCartItem(user_id,cart_item_id,quantity);

    return result;
}


export const removeCartItem = async(req)=>{
    const {cart_item_id} = req.params;
    const user_id = req.user?.id;

    if(!isValidUUID(cart_item_id)){
        throw new ApiError(
            400,
            "Invalid id format"
        )
    }

    const deleteItem = await cartRepository.removeCartItem(user_id,cart_item_id);

    return deleteItem;


}