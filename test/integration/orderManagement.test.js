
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


const ADMIN_EMAIL = "exampleadmin@gmail.com";
const ADMIN_PASSWORD = "exampleamdin";


const USER_EMAIL = "exampleUser@gmail.com";
const USER_PASSWORD = "exampleUser";

let userCookie;
let adminCookie;

describe("Order Management",()=>{

    beforeAll(async () => {
        //* Login
        const loginAdmin = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD
            });
            
        expect(loginAdmin.statusCode).toBe(200);

        adminCookie = loginAdmin.headers["set-cookie"];

        const loginUser = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: USER_EMAIL,
                password: USER_PASSWORD
            });

        userCookie = loginUser.headers["set-cookie"];
        expect(loginUser.statusCode).toBe(200);
    });

    //* GET Orders
    test("should return 200,with order details",async()=>{
        const response = await request(app)
            .get("/api/v1/orderManagement")
            .set("Cookie",adminCookie);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        
    });

    test("should return 403,Unauthorized Access",async()=>{
        const response = await request(app)
            .get("/api/v1/orderManagement")
            .set("Cookie",userCookie);

        expect(response.statusCode).toBe(403);
        expect(response.body.success).toBe(false);
        
    });



})