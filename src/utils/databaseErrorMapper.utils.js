
export const mapDatabaseError = (err) => {
    switch (err.code) {
        case "23505":
            switch (err.constraint) {
                case "variants_sku_key":
                    return {
                        statusCode: 409,
                        message: "SKU already exists"
                    };

                case "unique_product_variant_attributes":
                    return {
                        statusCode: 409,
                        message: "This variant already exists for the product"
                    };
                    
                case "users_email_lower_unique":
                    return {
                        statusCode: 409,
                        message: "Email already exists"
                    };

                default:
                    return {
                        statusCode: 409,
                        message: "Resource already exists"
                    };
            }

        case "23503":
            return {
                statusCode: 400,
                message: "Referenced resource does not exist"
            };

        case "23514":
        case "23502":
        case "22P02":
            return {
                statusCode: 400,
                message: "Invalid data provided"
            };

        default:
            return null;
    }
};
