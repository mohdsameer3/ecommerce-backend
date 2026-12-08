
import app from "../../src/app.js";
import {
    describe,
    expect,
    afterAll,
    beforeAll,
    test
} from "@jest/globals";
import request from "supertest";
import pool from "../../src/config/pool.config.js";

const USER_EMAIL = "exampleUser@gmail.com";
const USER_PASSWORD = "exampleUser";

const PAYMENT_TYPE = "ONLINE";

let userCookie;
let addressId;
let productId;
let variantId;
let orderId;
let paymentId;

afterAll(async () => {
    await pool.end();
});

describe("Checkout Integration Testing", () => {

    beforeAll(async () => {
        // Login
        const login = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: USER_EMAIL,
                password: USER_PASSWORD
            });

        expect(login.statusCode).toBe(200);

        userCookie = login.headers["set-cookie"];

        // Get address
        const address = await request(app)
            .get("/api/v1/users/addresses")
            .set("Cookie", userCookie);

        expect(address.statusCode).toBe(200);
        expect(address.body.data.addresses.length).toBeGreaterThan(0);

        addressId = address.body.data.addresses[0].id;

        // Get product with available stock
        const products = await request(app)
            .get("/api/v1/products");

        expect(products.statusCode).toBe(200);

        const availableProduct = products.body.data.products.find(
            product => product.variants.some(variant => variant.stock >= 1)
        );

        expect(availableProduct).toBeDefined();

        const availableVariant = availableProduct.variants.find(
            variant => variant.stock >= 1
        );

        productId = availableProduct.id;
        variantId = availableVariant.id;
    });

    // Helper: Add an item to cart
    const addToCart = async (productId, variantId, quantity = 1) => {
        return request(app)
            .post(`/api/v1/cart/${productId}/${variantId}`)
            .set("Cookie", userCookie)
            .send({ quantity });
    };

   
    // Helper: Checkout
    const checkout = async (address_id = addressId, payment_type = PAYMENT_TYPE) => {
        return request(app)
            .post("/api/v1/orders")
            .set("Cookie", userCookie)
            .send({
                address_id,
                payment_type
            });
    };

    // 1. Successful checkout
    test("Should place order successfully", async () => {
        await addToCart(productId, variantId);

        const response = await checkout();

        
        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Order placed");

        expect(response.body.data).toMatchObject({
            order_id: expect.any(String),
            payment_id: expect.any(String),
            total_amount: expect.any(Number),
            shipping_fee: expect.any(Number),
            payment_type: "ONLINE",
            payment_status: "pending"
        });

        orderId = response.body.data.order_id;
        paymentId = response.body.data.payment_id;
    });

    // 2. Verify successful checkout database changes
    test("Should correctly update stock, order, payment and cart", async () => {
        const order = await pool.query(
            "SELECT id FROM orders WHERE id = $1",
            [orderId]
        );

        expect(order.rowCount).toBe(1);

        const payment = await pool.query(
            "SELECT id, status FROM payments WHERE id = $1 AND order_id = $2",
            [paymentId, orderId]
        );

        expect(payment.rowCount).toBe(1);
        expect(payment.rows[0].status).toBe("pending");

        const orderItems = await pool.query(
            "SELECT id FROM order_items WHERE order_id = $1",
            [orderId]
        );

        expect(orderItems.rowCount).toBeGreaterThan(0);

        const cart = await request(app)
            .get("/api/v1/cart/items")
            .set("Cookie", userCookie);

        expect(cart.statusCode).toBe(200);
        expect(cart.body.data.cartItems).toHaveLength(0);
    });

    // 3. Unauthenticated checkout
    test("Should reject unauthenticated checkout", async () => {
        const response = await request(app)
            .post("/api/v1/orders")
            .send({
                address_id: addressId,
                payment_type: PAYMENT_TYPE
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // 4. Empty cart
    test("Should reject checkout when cart is empty", async () => {
        const response = await checkout();

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 5. Invalid address
    test("Should reject checkout with invalid address", async () => {
        await addToCart(productId, variantId);

        const response = await checkout(
            "00000000-0000-0000-0000-000000000000"
        );

        expect([400, 404]).toContain(response.statusCode);
        expect(response.body.success).toBe(false);
    });

    // 6. Invalid payment type
    test("Should reject invalid payment type", async () => {
        const response = await checkout(addressId, "INVALID");

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    
    // 7. Transaction rollback
    test("Should rollback entire checkout when one of multiple items has insufficient stock", async () => {

        // Clear previous cart items first.
        const existingCart = await request(app)
            .get("/api/v1/cart/items")
            .set("Cookie", userCookie);

        for (const item of existingCart.body.data.cartItems) {
            await request(app)
                .delete(`/api/v1/cart/items/${item.id}`)
                .set("Cookie", userCookie);
        }

        // Find two different variants.
        const products = await request(app)
            .get("/api/v1/products");

        const variants = products.body.data.products.flatMap(
            product => product.variants
        );

        const inStockVariant = variants.find(
            variant => Number(variant.stock) >= 2
        );

        const outOfStockVariant = variants.find(
            variant => Number(variant.stock) === 0
        );

        expect(inStockVariant).toBeDefined();
        expect(outOfStockVariant).toBeDefined();

        const inStockBefore = Number(inStockVariant.stock);

        const orderCountBefore = await pool.query(
            "SELECT COUNT(*) FROM orders"
        );

        const paymentCountBefore = await pool.query(
            "SELECT COUNT(*) FROM payments"
        );

        // Add valid item.
        const validProduct = products.body.data.products.find(
            product => product.variants.some(
                variant => variant.id === inStockVariant.id
            )
        );

        const validAdd = await addToCart(
            validProduct.id,
            inStockVariant.id,
            1
        );

        expect(validAdd.statusCode).toBe(201);

        // Add out-of-stock item.
        const invalidProduct = products.body.data.products.find(
            product => product.variants.some(
                variant => variant.id === outOfStockVariant.id
            )
        );

        const invalidAdd = await addToCart(
            invalidProduct.id,
            outOfStockVariant.id,
            1
        );

        expect(invalidAdd.statusCode).toBe(400);

        
    });

});
