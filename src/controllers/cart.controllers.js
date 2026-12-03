
import * as cartService from "../services/cart.services.js"
import ApiResponse from "../utils/ApiResponse.utils.js"

export const addToCart = async(req,res,next)=>{
    
    
    const result = await cartService.addToCart(req);

    return res.status(201).json(new ApiResponse(
        201,
        "Product Added to Cart ",
        {items:result}
    ));
    
};



export const getCartItems = async(req,res,next)=>{
    const result = await cartService.getCartItems(req);

    return res.status(200).json(new ApiResponse(
        200,
        "Cart items",
        {cartItems:result.cartItems,cartTotal:result.cartTotal}
    ));
};


export const updateCartItem = async(req,res,next)=>{
    
    const result = await cartService.updateCartItem(req);
    
    return res.status(200).json(new ApiResponse(
         200,
        "Item Updated Successfully",
        {cartItem:result}
    ));
}


export const removeCartItem = async(req,res,next)=>{
    
    const deleteItem = await cartService.removeCartItem(req);

    return res.status(200).json(new ApiResponse(
        200,
        "Item removed successfully",
        deleteItem
    ));
}
