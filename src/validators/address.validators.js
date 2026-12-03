import { z } from "zod";

export const addressSchema = z.object({
    address_line1: z.string()
        .trim()
        .min(1, "Address line 1 is required")
        .max(255, "Address line 1 cannot exceed 255 characters"),

    address_line2: z.string()
        .trim()
        .max(255, "Address line 2 cannot exceed 255 characters")
        .optional(),

    city: z.string()
        .trim()
        .min(1, "City is required")
        .max(100, "City cannot exceed 100 characters"),

    state: z.string()
        .trim()
        .min(1, "State is required")
        .max(100, "State cannot exceed 100 characters"),

    postal_code: z.string()
        .trim()
        .min(1, "Postal code is required")
        .max(20, "Postal code cannot exceed 20 characters"),

    country: z.string()
        .trim()
        .min(1, "Country is required")
        .max(100, "Country cannot exceed 100 characters"),

    phone_number: z.string()
    .trim()
    .regex(
        /^(?:\+91[\s-]?|91[\s-]?|0)?[6-9]\d{9}$/,
        "Enter a valid Indian phone number"
    )
});