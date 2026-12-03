import express from "express";
import {authMiddleware} from "../middleware/auth.middleware.js"
import { validate } from "../middleware/validate.middleware.js";
import { addToCartSchema, UpdateCartSchema } from "../validators/cart.validator.js";
import { addToCart, getCartItems, removeCartItem, updateCartItem } from "../controllers/cart.controllers.js";

const cartRouter = express.Router();


cartRouter.post(
    '/:product_id/:variant_id',
    authMiddleware,
    validate(addToCartSchema),
    addToCart
);

cartRouter.get(
    '/items',
    authMiddleware,
    getCartItems
);

cartRouter.patch(
    '/items/:cart_item_id',
    authMiddleware,
    validate(UpdateCartSchema),
    updateCartItem
)

cartRouter.delete(
    '/items/:cart_item_id',
    authMiddleware,
    removeCartItem
)


export default cartRouter;