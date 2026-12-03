import z, { email } from "zod";


export const signupSchema = z.object({
    name:z.string()
        .trim()
        .min(1,"name is required")
        .max(255,"name cannot exceed 255 characters"),

    email:z.email("Invalid email").trim(),
    
    password:z.string()
            .min(8,"Password must be atleast 8 character long")
            .max(100,"password cannot exceed 100 characters")
    
});

export const loginSchema = z.object({
    email:z.email("invalid email").trim(),
    password:z.string().min(1,"password is required")
});