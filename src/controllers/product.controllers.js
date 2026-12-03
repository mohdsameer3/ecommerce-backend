
import * as productService from "../services/product.services.js";
import ApiError from "../utils/errorClass.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";

//* Admin operation
export const createProducts = async (req, res, next) => {

    try {

        const product = await productService.createProducts(req.body);

        return res.status(201).json({
            message: "prodcut created",
            success: true,
            product
        });

    } catch (error) {
        next(error)
    }

};


//*Browsing
export const getProducts = async (req, res, next) => {

    const products = await productService.getProducts(req.query);

    return res.status(200).json(new ApiResponse(
        200,
        "Product retrieved successfully",
        products
    ));
};



//* prodcut by id
export const getProduct = async (req, res, next) => {
    const product = await productService.getProduct(req.params.product_id);
    return res.status(200).json(new ApiResponse(
        200,
        "product retrieved successfully",
        { product }
    ));
};



//*update products
export const updateProduct = async (req, res, next) => {
    const data = req.body;
    const { product_id } = req.params;

    const product = await productService.updateProduct(data, product_id);

    return res.status(200).json(new ApiResponse(
        200,
        "product updated successfully",
        { product }
    ))
};


//* product deleteion Admin only:
export const deleteProduct = async (req, res, next) => {
    const { product_id } = req.params;

    const product = await productService.deleteProduct(product_id);

    if (product.rowCount === 0) {
        throw new ApiError(404, "product not found");
    }

    return res.status(200).json(new ApiResponse(
        200,
        "product deleted successfully",
        { product }
    ));
};



//* add variants to existing products
export const addVariants = async (req, res, next) => {

    const { product_id } = req.params;
    const { variants } = req.body;

    const result = await productService.addVariants(product_id, variants);

    if (!result) {
        throw new ApiError(
            400,
            "something went wrong"
        )
    }

    return res.status(201).json(new ApiResponse(
        201,
        "Variant added successfully"
    ));


};


//* update existing variants by id
export const updateVariant = async (req, res, next) => {
    const { product_id, variant_id } = req.params;

    const variantList = req.body;

    const result = await productService.updateVariant(product_id, variant_id, variantList);

    return res.status(200).json({
        success: true,
        message: "variant updated successfully",
        result
    });
}


//* delete variants
export const deleteVariants = async (req, res, next) => {
    const { product_id, variant_id } = req.params;

    const result = await productService.deleteVariants(variant_id, product_id);

    return res.status(200).json(new ApiResponse(
        200,
        "Variant deletion successful",
        {product:result}
    ))
};


