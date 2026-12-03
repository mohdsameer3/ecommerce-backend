import * as productRepository from '../repository/product.repository.js'
import ApiError from '../utils/errorClass.utils.js';
import { validate as isValidUUID } from "uuid";

//* Done 
//* Admin operation
export const createProducts = async (body) => {
    const { name, description, category_id, variants } = body;

    const categoryExists =
        await productRepository.categoryExists(category_id);

    if (!categoryExists) {
        throw new ApiError(400, "Invalid category ID");
    }



    return productRepository.createProducts(
        name,
        description,
        category_id,
        variants
    );

};


//* Browsing
export const getProducts = async (query) => {

    const limit = query.limit === undefined
        ? 50
        : Number(query.limit);

    const page = query.page === undefined
        ? 1
        : Number(query.page);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw new ApiError(400, "Limit must be an integer between 1 and 100");
    }

    if (!Number.isInteger(page) || page < 1) {
        throw new ApiError(400, "Page must be a positive integer");
    }

    const queryList = {};

    if (query.category_id !== undefined) {
        const categoryId = Number(query.category_id);

        if (!Number.isInteger(categoryId) || categoryId < 1) {
            throw new ApiError(400, "Invalid category_id");
        }

        queryList.category_id = categoryId;
    }

    if (query.name !== undefined) {
        if (typeof query.name !== "string" || query.name.trim().length === 0) {
            throw new ApiError(400, "Name must be a non-empty string");
        }

        queryList.name = query.name.trim();
    }



    const result = await productRepository.getProducts(queryList, limit, page);
    const productMap = new Map();

    for (const row of result.products.rows) {
        if (!productMap.has(row.product_id)) {
            productMap.set(row.product_id, {
                id: row.product_id,
                name: row.product_name,
                description: row.description,
                category: row.category,
                variants: []
            });
        }

        if (row.variant_id !== null) {
            productMap.get(row.product_id).variants.push({
                id: row.variant_id,
                price: row.price,
                sku:row.sku,
                stock: row.stock,
                attributes: row.attributes
            })
        }
    }
    const products = Array.from(productMap.values());
    const totalProducts = Number(result.totalProduct.rows[0].totalproducts)
    const totalPages = Math.ceil(totalProducts / limit)
    return {
        products,
        pagination: {
            page,
            limit,
            totalProducts,
            totalPages
        }

    };

};


//* product_by_id
export const getProduct = async (product_id) => {

    if (!isValidUUID(product_id)) {
        throw new ApiError(400, "Invalid Product ID format")
    }

    const result = await productRepository.getProduct(product_id);

    const productMap = new Map();

    for (const row of result.rows) {
        if (!productMap.has(row.product_id)) {
            productMap.set(row.product_id, {
                id: row.product_id,
                name: row.product_name,
                description: row.description,
                category: row.category,
                variants: []
            })
        }

        if (row.variant_id !== null) {
            productMap.get(row.product_id).variants.push({
                id: row.variant_id,
                price: row.price,
                sku:row.sku,
                stock: row.stock,
                attributes: row.attributes
            })
        }
    }
    if (productMap.size === 0) {
        throw new ApiError(404, "Product not found");
    }
    const product = Array.from(productMap.values())
    return product;
};


//* updation route
export const updateProduct = async (data, product_id) => {


    const product = await productRepository.updateProduct(data, product_id);

    if (product.rowCount === 0) {
        throw new ApiError(
            404,
            "Product not found"
        )
    }
    return product.rows;
};


//*product deleteion admin only;
export const deleteProduct = async (product_id) => {

    if (!isValidUUID(product_id)) {
        throw new ApiError(400, "Invalid UUID format");
    }

    const product = await productRepository.deleteProduct(product_id);

    return product.rows;
};


//* add variants to existing products
export const addVariants = async (product_id, variantsList) => {


    if (!isValidUUID(product_id)) {
        throw new ApiError(
            400,
            "Invalid UUID format"
        )
    }
    const result = await productRepository.addVariants(product_id, variantsList);
    return result;
};

export const updateVariant = async (product_id, variant_id, variantsList) => {

    const result =
        await productRepository.updateVariant(
                product_id,
                variant_id,
                variantsList
        );

    if(result.rowCount===0){
        throw new ApiError(
            404,
            "Not found"
        )
    }
    return result.rows[0];
}

//* deletion of variants admin only
export const deleteVariants = async (variant_id, product_id) => {

    if (!isValidUUID(variant_id) || !isValidUUID(product_id)) {
        throw new ApiError(400, "Invalid UUID format");
    }

    const result = await productRepository.deleteVariants(variant_id, product_id);

    return result.rows;
};