import app from "../../src/app.js";
import { describe, expect } from "@jest/globals";
import request from "supertest";
import { afterAll } from "@jest/globals";
import pool from "../../src/config/pool.config.js";
afterAll(async () => {
    await pool.end();
});


let id;
describe("Products", () => {

    test("/api/v1/products", async () => {
        const response = await request(app)
            .get("/api/v1/products");

        id = response.body.data.products[0].id;

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.data).toBeDefined();
        expect(response.body.data.products).toBeInstanceOf(Array);
    });

    test("Should return 400 when product ID format is invalid", async () => {
        const id = "abcdjdj";

        const response = await request(app)
            .get(`/api/v1/products/${id}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid Product ID format");
    });

    test("Should return 404 when not product is found", async () => {

        const id = "7f3a9c21-8b64-4d2e-a951-6c0f82b73e14";

        const response = await request(app)
            .get(`/api/v1/products/${id}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Product not found");
    });

    

    test("Should return 200 when  product is found", async () => {

    

        const response = await request(app)
            .get(`/api/v1/products/${id}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.data).toBeDefined();
        expect(response.body.data.product).toHaveLength(1);

        expect(response.body.data.product[0].id).toBe(id);

        expect(response.body.data.product[0].variants).toBeInstanceOf(Array);

    });
})

