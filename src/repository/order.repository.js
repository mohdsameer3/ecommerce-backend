import pool from "../config/pool.config.js"
import ApiError from "../utils/errorClass.utils.js";


export const checkOut = async (user_id, address_id, payment_type) => {

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        const addressVerification = await client.query(
            `SELECT id,
                    city,
                    postal_code,
                    address_line1,
                    country 
             FROM addresses
             Where id = $1 AND user_id = $2
             FOR UPDATE`,
            [address_id, user_id]
        );

        if (addressVerification.rowCount === 0) {
            throw new ApiError(
                400,
                "Address not found"
            )
        }

        const address_snapshot = addressVerification.rows[0];

        const lockOnCart = await client.query(
            `
            SELECT id FROM carts 
            WHERE user_id = $1
            FOR UPDATE 
            `,
            [user_id]
        );

        if (lockOnCart.rowCount === 0) {
            throw new ApiError(
                404,
                "Cart not found"
            )
        }

        const cart_id = lockOnCart.rows[0].id;

        const cartItems = await client.query(
            `SELECT ci.id,
                    ci.variant_id,
                    ci.quantity
             FROM cart_items ci 
             WHERE cart_id = $1`,
            [cart_id]
        );

        if (cartItems.rowCount === 0) {
            throw new ApiError(
                400,
                "Your cart is empty"
            )
        }

        const variantIds = cartItems.rows.map(item => item.variant_id);

        const variants = await client.query(
            `SELECT v.id,
                    v.price,
                    v.stock,
                    v.attributes,
                    p.name as product_name
             FROM variants v
             JOIN products p 
             ON v.product_id = p.id
             WHERE v.id = ANY($1::uuid[])
             ORDER BY v.id
             FOR UPDATE OF v;
                `,
            [variantIds]
        );

        if (variants.rowCount !== variantIds.length) {
            throw new ApiError(404, "One or more variants not found");
        }

        const variantMap = new Map(
            variants.rows.map(variant => [variant.id, variant])
        );

        for (const cartItem of cartItems.rows) {

            const variant = variantMap.get(cartItem.variant_id);

            if (Number(cartItem.quantity) > variant.stock) {
                throw new ApiError(409, "Insufficient stock");
            }
        }

        let subtotal = 0;

        for (const cartItem of cartItems.rows) {
            const variant = variantMap.get(cartItem.variant_id);
            const amount = Number(cartItem.quantity) * Number(variant.price);
            subtotal += amount;
        }

        const shipping_fee = subtotal >= 999 ? 80 : 0;

        const final_order_total = subtotal + shipping_fee;

        //*inventory deduction

        for (const cartItem of cartItems.rows) {
            const variant = variantMap.get(cartItem.variant_id);
            const result = await client.query(
                `UPDATE variants 
                    SET stock=stock-$1
                    where id=$2 AND stock>=$1`,
                [cartItem.quantity, variant.id]
            );
            if (result.rowCount !== 1) {
                throw new ApiError(409, "Insufficient stock");
            }
        }

        //*order creation

        const createOrder = await client.query(
            `INSERT INTO 
                orders(user_id,address_snapshot,shipping_fee,total_amount)
                VALUES($1,$2,$3,$4) 
                RETURNING id;`,
            [user_id, address_snapshot, shipping_fee, final_order_total]
        );

        const order_id = createOrder.rows[0].id;

        //*order_item creation

        for (const cartItem of cartItems.rows) {
            const variant = variantMap.get(cartItem.variant_id);

            await client.query(
                `INSERT INTO order_items
                (order_id, variant_id, quantity, product_name, unit_price, variant_snapshot)
                VALUES($1, $2, $3, $4, $5, $6)`,
                [
                    order_id,
                    variant.id,
                    cartItem.quantity,
                    variant.product_name,
                    variant.price,
                    variant.attributes
                ]
            );
        }

        //*payment
        const paymentRecord = await client.query(
            `INSERT INTO payments(order_id,amount,payment_type)
             VALUES($1,$2,$3)
             RETURNING id;`,
            [order_id, final_order_total, payment_type]
        );
        const payment_id = paymentRecord.rows[0].id;

        //*deleting cart_items;

        await client.query(
            `DELETE FROM cart_items 
             WHERE cart_id = $1`,
            [cart_id]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        return {
            order_id,
            payment_id,
            total_amount: final_order_total,
            shipping_fee,
            payment_type,
            payment_status: "pending"
        };


    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.log(rollbackError)
            }
        }
        throw error
    } finally {
        client.release();
    }
}


export const getOrderHistory = async (user_id) => {

    const order_history = await pool.query(
        `SELECT 
            o.id AS order_id,
            o.status,
            o.total_amount,
            o.created_at,

            COALESCE(
                (
                    SELECT JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'order_item_id', oi.id,
                            'variant_id', oi.variant_id,
                            'product_name', oi.product_name,
                            'quantity', oi.quantity,
                            'unit_price', oi.unit_price,
                            'variant_snapshot', oi.variant_snapshot
                        )
                        ORDER BY oi.created_at ASC
                    )
                    FROM order_items oi
                    WHERE oi.order_id = o.id
                ),
                '[]'::JSON
            ) AS items,

            COALESCE(
                (
                    SELECT JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'payment_id', p.id,
                            'payment_type', p.payment_type,
                            'payment_status', p.status,
                            'amount', p.amount,
                            'created_at', p.created_at
                        )
                        ORDER BY p.created_at DESC
                    )
                    FROM payments p
                    WHERE p.order_id = o.id
                ),
                '[]'::JSON
            ) AS payments

        FROM orders o
        WHERE o.user_id = $1
        ORDER BY o.created_at DESC`,
        [user_id]
    );

    return order_history.rows;
};


export const getOrderHistoryById = async (orderId, user_id) => {
    const order_history = await pool.query(
        `Select 
            o.id AS order_id,
            o.status,
            o.total_amount,
            o.created_at,

            JSON_AGG(
                JSON_BUILD_OBJECT(
                    'order_item_id', oi.id,
                    'variant_id', oi.variant_id,
                    'product_name', oi.product_name,
                    'quantity', oi.quantity,
                    'unit_price', oi.unit_price,
                    'variant_snapshot', oi.variant_snapshot
                )
            ) as item

            from orders o
            join order_items oi 
            on o.id = oi.order_id
            where o.user_id = $1 AND o.id = $2
            GROUP BY o.id
            order by o.created_at DESC`,
        [user_id, orderId]
    );

    return order_history.rows;
}