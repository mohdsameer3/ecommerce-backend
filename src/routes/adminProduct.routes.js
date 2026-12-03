import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { authorizationMiddleware } from "../middleware/authorization.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { addVariantsSchema, productSchema, updateProductSchema } from "../validators/products.validators.js";
import { addVariants, createProducts, deleteProduct, deleteVariants, updateProduct, updateVariant } from "../controllers/product.controllers.js";

const adminRouter = express.Router();

adminRouter.use(authMiddleware);

adminRouter.use(authorizationMiddleware("admin"));


adminRouter.post(
    '/',
    validate(productSchema),
    createProducts
);

adminRouter.patch(
    '/:product_id',
    validate(updateProductSchema),
    updateProduct
);


adminRouter.delete(
    '/:product_id',
    deleteProduct
);

adminRouter.post(
    '/:product_id/variants',
    validate(addVariantsSchema),
    addVariants
);

// TODO : input validation
adminRouter.patch(
    '/:product_id/variants/:variant_id',
    updateVariant
);


// TODO : input validation
adminRouter.delete(
    '/:product_id/variants/:variant_id',
    deleteVariants
)








export default adminRouter