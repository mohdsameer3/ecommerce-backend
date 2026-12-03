import z from "zod";


export const variantSchema = z.object({
    sku:z.string().trim().min(1,"sku is required"),
    price:z.number().positive("Price must be greater than 0"),
    stock:z.number().int().min(0,"Stock cannot be negative"),

    attributes:z.record(
        z.string(),
        z.unknown()
    ).refine(
        (attributes)=>Object.keys(attributes).length>0,
        "Attributes cannot be empty"
    )
});

export const productSchema = z.object({
    name:z.string()
        .trim()
        .min(1, "Product name is required")
        .max(255, "Product name cannot exceed 255 characters"),
    
    description:z.string().nullable().optional(),
    category_id:z.number().int().positive(),

    variants: z.array(variantSchema)
             .min(1, "Every product must have at least one variant")
});


export const updateProductSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Product name is required")
        .max(200, "Product name cannot exceed 200 characters")
        .optional(),

    description: z.string()
        .trim()
        .max(5000, "Description cannot exceed 5000 characters")
        .nullable()
        .optional(),

    category_id: z.coerce.number()
        .int("Category ID must be an integer")
        .positive("Category ID must be positive")
        .optional()
})
.strict()
.refine(
    data => Object.keys(data).length > 0,
    { message: "At least one field is required" }
);



export const addVariantsSchema = z.object({
    variants:z.array(variantSchema).min(1, "At least one variant is required")
});


export const updateVariantSchema = z.object({
    sku:z.string().trim().min(1,"sku is required").optional(),
    price:z.number().positive("Price must be greater than 0").optional(),
    stock:z.number().int().min(0,"Stock cannot be negative").optional(),

    attributes:z.record(
        z.string(),
        z.unknown()
    ).refine(
        (attributes)=>Object.keys(attributes).length>0,
        "Attributes cannot be empty"
    ).optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    { message: "At least one field is required" }
)