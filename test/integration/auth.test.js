import app from "../../src/app.js";
import { describe, expect } from "@jest/globals";
import request from "supertest";
import { afterAll } from "@jest/globals";
import pool from "../../src/config/pool.config.js";

afterAll(async () => {
    await pool.end();
});



describe("Authentication", () => {

    test("Login Endpoint testing", async () => {
        const response = await request(app)
            .post('/api/v1/auth/login')
            .send({
                "email": "exampleUser@gmail.com",
                "password": "exampleUser"
            });

        expect(response.statusCode).toBe(200);
        expect(response.headers["set-cookie"]).toBeDefined();

        const cookies = response.headers["set-cookie"];

        const protectedRoutes = await request(app)
            .get("/api/v1/products")
            .set("Cookie", cookies);

        expect(protectedRoutes.statusCode).toBe(200);

    });

    test("Should reject invalid credentials", async () => {
        const response = await request(app)
            .post('/api/v1/auth/login')
            .send({
                email: "tester@gmail.com",
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
    });

    
})


