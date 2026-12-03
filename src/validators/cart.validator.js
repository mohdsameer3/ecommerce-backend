import z from "zod";


export const addToCartSchema = z.object({
    quantity: z.number().int().positive().default(1)

}).default({quantity:1});


export const UpdateCartSchema = z.object({
    quantity:z.number().int().positive().default(1)
});


