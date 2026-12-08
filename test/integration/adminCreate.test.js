
import app from "../../src/app.js";
import { describe, expect, test, beforeAll, afterAll } from "@jest/globals";
import request from "supertest";
import pool from "../../src/config/pool.config.js";

let userCookie;
let adminCookie;


const ADMIN_EMAIL="example@gmail.com";

const ADMIN_PASSWORD="example1234"

const USER_EMAIL="exampleUser@gmail.com"

const USER_PASSWORD="exampleUser1234"

afterAll(async () => {
    await pool.end();
});

const productData = {
    name: "Royal Wine Banarasi Silk Saree",
    description:
        "Elegant handwoven Banarasi silk saree featuring intricate gold zari floral motifs, a richly detailed pallu, and a traditional woven border.",
    category_id: 2,
    variants: [
        {
            price: 3499,
            stock: 12,
            sku: `BRS-WINE-${Date.now()}`,
            attributes: {
                size: "Free Size",
                color: "Wine"
            }
        },
        {
            price: 3799,
            stock: 8,
            sku: `BRS-GREEN-${Date.now()}`,
            attributes: {
                size: "Free Size",
                color: "Emerald Green"
            }
        },
        {
            price: 3599,
            stock: 10,
            sku: `BRS-BLUE-${Date.now()}`,
            attributes: {
                size: "Free Size",
                color: "Royal Blue"
            }
        }
    ]
};

describe("Admin Product Create", () => {

    beforeAll(async () => {
        const userLogin = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: USER_EMAIL,
                password: USER_PASSWORD
            });

        const adminLogin = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD
            });
           
        // Adjust this if your login response uses a different cookie name.
        userCookie = userLogin.headers["set-cookie"];
        adminCookie = adminLogin.headers["set-cookie"];

        expect(userLogin.statusCode).toBe(200);
        expect(adminLogin.statusCode).toBe(200);
        expect(userCookie).toBeDefined();
        expect(adminCookie).toBeDefined();
    });

    test("Should return 401 when user is not authenticated", async () => {
        const response = await request(app)
            .post("/api/v1/admin/products")
            .send(productData);

        expect(response.statusCode).toBe(401);
    });

    test("Should return 403 when normal user tries to create product", async () => {
        const response = await request(app)
            .post("/api/v1/admin/products")
            .set("Cookie", userCookie)
            .send(productData);

        expect(response.statusCode).toBe(403);
    });

    test("Should return 201 when admin creates product successfully", async () => {
        const response = await request(app)
            .post("/api/v1/admin/products")
            .set("Cookie", adminCookie)
            .send(productData);

        expect(response.statusCode).toBe(201);
        
    });

    test("Should reject invalid product data", async () => {
        const invalidData = {
            ...productData,
            name: ""
        };

        const response = await request(app)
            .post("/api/v1/admin/products")
            .set("Cookie", adminCookie)
            .send(invalidData);

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });
});
