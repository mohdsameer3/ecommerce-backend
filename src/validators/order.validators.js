import z from "zod";

export const checkOutSchema = z.object({
    payment_type: z.enum(["COD", "ONLINE"]),
    address_id: z.uuid()
});