
import pool from "../config/pool.config.js"
import ApiError from "../utils/errorClass.utils.js";

//*Add_to_cart 

export const addToCart = async (product_id, variant_id, user_id, quantity) => {

    const client = await pool.connect();
    let transactionStarted = false;

    try {


        //*TRANSACTION STARTED

        await client.query('BEGIN');
        transactionStarted = true;


        const variantCheck = await client.query(
            `select stock,price,attributes
             From variants where 
             product_id=$1 and id=$2 
             For Update`,
            [product_id, variant_id]
        );

        //* if variant now found
        if (variantCheck.rowCount === 0) {
            throw new ApiError(
                404,
                "Variant not found"
            )
        }
        //*fetching stock
        const stock = variantCheck.rows[0].stock;

        const cartCheck = await client.query(
            `INSERT INTO carts(user_id)
             VALUES($1) ON CONFLICT (user_id) DO NOTHING
             RETURNING id;`,
            [user_id]
        );

        let cart_id;
        if (cartCheck.rowCount === 0) {

            const result = await client.query(
                `SELECT id
                 FROM carts
                 WHERE user_id = $1;`,
                [user_id]
            );

            if (result.rowCount === 0) {
                throw new ApiError(500, "Failed to retrieve cart");
            }

            cart_id = result.rows[0].id;


        } else {
            cart_id = cartCheck.rows[0].id
        }

        const isVariantExistsInCartItems = await client.query(
            `select id,quantity from cart_items
             where cart_id=$1 and variant_id=$2`,
            [cart_id, variant_id]
        );


        let requiredQuantity = quantity;

        if (isVariantExistsInCartItems.rowCount !== 0) {
            requiredQuantity += isVariantExistsInCartItems.rows[0].quantity;
        }


        if (requiredQuantity > stock) {
            throw new ApiError(
                400,
                "Not Enough stock"
            )
        }


        const result = await client.query(
            `INSERT INTO cart_items(cart_id,variant_id,quantity)
         VALUES($1,$2,$3) ON CONFLICT (cart_id,variant_id) 
         DO UPDATE
         SET quantity = cart_items.quantity + EXCLUDED.quantity
         RETURNING id,cart_id,variant_id,quantity`,
            [cart_id, variant_id, quantity]
        );



        await client.query('COMMIT');

        transactionStarted = false;

        return result.rows[0];


    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query('ROLLBACK')
            } catch (RollbackError) {
                console.log(RollbackError.message)
            }
        }
        throw error;
    } finally {
        client.release();
    }

};


export const getCartItems = async (user_id) => {
    const result = await pool.query(
        `SELECT
            ci.id AS cart_item_id,
            ci.variant_id,
            ci.cart_id,
            ci.quantity,

            p.id AS product_id,
            p.name AS product_name,
    
            
            v.price,
            v.attributes,
            v.stock as current_stock,

            (ci.quantity * v.price) AS subtotal,
            (ci.quantity <= v.stock) AS is_avaliable

         FROM carts c
         JOIN cart_items ci
            ON ci.cart_id = c.id
         JOIN variants v
            ON v.id = ci.variant_id
         JOIN products p
            ON p.id = v.product_id

         WHERE c.user_id = $1

         ORDER BY ci.created_at DESC`,
        [user_id]
    );

    return result.rows;
};


export const updateCartItem = async (user_id, cart_item_id, quantity) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // 1. Lock user's cart
        const cartResult = await client.query(
            `SELECT id FROM carts
             WHERE user_id = $1
             FOR UPDATE`,
            [user_id]
        );

        if (cartResult.rowCount === 0) {
            throw new ApiError(404, "Cart not found");
        }

        const cart_id = cartResult.rows[0].id;

        // 2. Fetch cart item
        const itemResult = await client.query(
            `SELECT variant_id, quantity
             FROM cart_items
             WHERE cart_id = $1
             AND id = $2`,
            [cart_id, cart_item_id]
        );

        if (itemResult.rowCount === 0) {
            throw new ApiError(404, "Cart item not found");
        }

        const variant_id = itemResult.rows[0].variant_id;

        // 3. Lock variant
        const stockCheck = await client.query(
            `SELECT stock FROM variants
             WHERE id = $1
             FOR UPDATE`,
            [variant_id]
        );

        if (stockCheck.rowCount === 0) {
            throw new ApiError(404, "Variant not found");
        }

        // 4. Validate stock
        if (quantity > stockCheck.rows[0].stock) {
            throw new ApiError(400, "Not enough stock");
        }

        // 5. Update cart item
        const updateItem = await client.query(
            `UPDATE cart_items
             SET quantity = $3
             WHERE cart_id = $1
             AND id = $2
             RETURNING id, variant_id, quantity`,
            [cart_id, cart_item_id, quantity]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        return updateItem.rows[0];

    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.log(rollbackError);
            }
        }

        throw error;
    } finally {
        client.release();
    }
};


export const removeCartItem = async (user_id, cart_item_id) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // 1. Lock user's cart
        const cartResult = await client.query(
            `SELECT id FROM carts
             WHERE user_id = $1
             FOR UPDATE`,
            [user_id]
        );

        if (cartResult.rowCount === 0) {
            throw new ApiError(404, "Cart not found");
        }

        const cart_id = cartResult.rows[0].id;

        // 2. Delete cart item
        const deleteItem = await client.query(
            `DELETE FROM cart_items
             WHERE cart_id = $1
             AND id = $2
             RETURNING id, variant_id, quantity`,
            [cart_id, cart_item_id]
        );

        if (deleteItem.rowCount === 0) {
            throw new ApiError(404, "Cart item not found");
        }

        await client.query('COMMIT');
        transactionStarted = false;

        return deleteItem.rows[0];

    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.log(rollbackError);
            }
        }

        throw error;
    } finally {
        client.release();
    }
};
