import app from "../../src/app.js";
import { beforeAll, describe, expect,afterAll } from "@jest/globals";
import request from "supertest";
import pool from "../../src/config/pool.config.js";

afterAll(async () => {
    await pool.end();
});

let userCookie;


const USER_EMAIL="exampleUser@gmail.com"

const USER_PASSWORD= "exampleUser";

let product_id;
let variant_id;

let valid_cart_item_id;

describe("Cart ",()=>{

    beforeAll(async () => {
        const userLogin = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: USER_EMAIL,
                password: USER_PASSWORD
            });

           
       
        userCookie = userLogin.headers["set-cookie"];
        
        expect(userLogin.statusCode).toBe(200);
        expect(userCookie).toBeDefined();
    });


   


    //* Add to cart
    test("Should return 201 with message cart created",async()=>{
        const productList = await request(app)
            .get('/api/v1/products');

         product_id = productList.body.data.products[0].id;
         variant_id = productList.body.data.products[0].variants[0].id; ;
        
        const response = await request(app)
                        .post(`/api/v1/cart/${product_id}/${variant_id}`)
                        .set("Cookie",userCookie)
                        
        
        valid_cart_item_id = response.body.data.items.id;

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toBeDefined();

    });

     //* Get  cart items
    test("Should return 200 with  cart items",async()=>{
        const response = await request(app)
                        .get("/api/v1/cart/items")
                        .set("Cookie",userCookie);
        

        expect(response.statusCode).toBe(200);

    });

    test("Should return 400 with message Stock not avaliable",async()=>{
        
        const response = await request(app)
                        .post(`/api/v1/cart/${product_id}/${variant_id}`)
                        .set("Cookie",userCookie)
                        .send({quantity:100})
                        
        expect(response.statusCode).toBe(400);
    });

    test("Should return 401,Unauthenticated user",async()=>{
        const product_id = "5a661ee7-76f3-4481-8005-e8e9be8e7a6b";
        const variant_id = "79c04376-dbfe-468b-a249-e854117b2d3d" ;

        const response = await request(app)
                        .post(`/api/v1/cart/${product_id}/${variant_id}`)
                        .send({quantity:100});

        
        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false)
        expect(response.body.message).toBe("Access denied. Please login first.")

    })



    //* Update cart items

    const invalid_cart_item_id = "b7549046-df3e-4dd2-be17-2ef43b8cb299";


    test("Should return 200 ,Successfull updation",async()=>{
        const response = await request(app)
                        .patch(`/api/v1/cart/items/${valid_cart_item_id}`)
                        .set("Cookie",userCookie)
                        .send({quantity:1});
        
        expect(response.statusCode).toBe(200);
    });

    
    test("Should return 400 with Error Invalid input",async()=>{
        const response = await request(app)
                        .patch(`/api/v1/cart/items/${valid_cart_item_id}`)
                        .set("Cookie",userCookie);
        
        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);          
    });

    test("Should return 400,Not enough stock",async()=>{
        const response = await request(app)
                        .patch(`/api/v1/cart/items/${valid_cart_item_id}`)
                        .set("Cookie",userCookie)
                        .send({quantity:10000});
        
        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false); 
        expect(response.body.message).toBe("Not enough stock")
    })

    test("Should return 401 ,Unauthenticated Requrest",async()=>{
        const response = await request(app)
                        .patch(`/api/v1/cart/items/${valid_cart_item_id}`)
        
        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Access denied. Please login first.")
    });


    test("Should return 404 ,Not Found",async()=>{
        const response = await request(app)
                        .patch(`/api/v1/cart/items/${invalid_cart_item_id}`)
                        .set("Cookie",userCookie)
                        .send({quantity:1});
        
        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Cart item not found")
        
        
    });



    //* Delete cart items

    // test("Should return 200,Successfull Deletion",async()=>{
    //     const response = await request(app)
    //                     .delete(`/api/v1/cart/items/${valid_cart_item_id}`)
    //                     .set("Cookie",userCookie);
        
    //      expect(response.statusCode).toBe(200);
    //      expect(response.body.success).toBe(true);
    //      expect(response.body.message).toBe("Item removed successfully");
    //      expect(response.body.data).toBeDefined()
    // });

    // test("Should return 404,Not Found",async()=>{
    //     const response = await request(app)
    //                     .delete(`/api/v1/cart/items/${valid_cart_item_id}`)
    //                     .set("Cookie",userCookie);
        
    //      expect(response.statusCode).toBe(404);
    //      expect(response.body.success).toBe(false);
    //      expect(response.body.message).toBe("Cart item not found");
         
    // });
    
});

