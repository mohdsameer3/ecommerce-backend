import express from "express";
import { getProduct, getProducts } from "../controllers/product.controllers.js";

const productRouter = express.Router();


//* Browsing
productRouter.get(
    '/',
    getProducts
);

//* product by id
productRouter.get(
    '/:product_id',
    getProduct
);


export default productRouter;