
import pool from "../config/pool.config.js";
import ApiError from "../utils/errorClass.utils.js";

export const getAllOrders = async (limit, page, queryList) => {

    const offset = (page - 1) * limit;

    const values = [];
    const filters = [];

    // 1. Order status filter
    if (queryList.order_status) {
        values.push(queryList.order_status);
        filters.push(`o.status = $${values.length}`);
    }

    // 2. Payment status filter
    if (queryList.payment_status) {
        values.push(queryList.payment_status);
        filters.push(`
            EXISTS (
                SELECT 1
                FROM payments p
                WHERE p.order_id = o.id
                AND p.status = $${values.length}
            )
        `);
    }

    // 3. Payment type filter
    if (queryList.payment_type) {
        values.push(queryList.payment_type);
        filters.push(`
            EXISTS (
                SELECT 1
                FROM payments p
                WHERE p.order_id = o.id
                AND p.payment_type = $${values.length}
            )
        `);
    }



    const whereClause = filters.length
        ? `WHERE ${filters.join(" AND ")}`
        : "";


    // Keep a copy of filter values for the count query
    const countValues = [...values];

    // Pagination placeholders
    values.push(limit);
    const limitPlaceholder = `$${values.length}`;

    values.push(offset);
    const offsetPlaceholder = `$${values.length}`;

    // Fetch orders
    const orders = await pool.query(
        `
        SELECT
            o.id,
            o.user_id,
            o.status,
            o.created_at,
            o.shipping_fee,
            o.total_amount,

            COALESCE(
                (
                    SELECT JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'payment_id', p.id,
                            'payment_type', p.payment_type,
                            'payment_status', p.status,
                            'payment_amount', p.amount
                        )
                        ORDER BY p.created_at DESC
                    )
                    FROM payments p
                    WHERE p.order_id = o.id
                ),
                '[]'::JSON
            ) AS payment_details

        FROM orders o

        ${whereClause}

        ORDER BY o.created_at DESC, o.id DESC

        LIMIT ${limitPlaceholder}
        OFFSET ${offsetPlaceholder}
        `,
        values
    );

    // Count matching orders
    const totalOrders = await pool.query(
        `
        SELECT COUNT(*) AS total_orders
        FROM orders o
        ${whereClause}
        `,
        countValues
    );

    const total = Number(totalOrders.rows[0].total_orders);

    return {
        orders: orders.rows,
        totalOrders: total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        limit
    };
};


export const getIndividualOrder = async(order_id)=>{
    const order = await pool.query(
        `SELECT o.id,
                o.user_id as user_id,
                o.created_at,
                o.status,
                o.shipping_fee,
                o.total_amount,
                o.address_snapshot,
                u.name AS username,
                u.email as userEmail,

                COALESCE((
                    SELECT JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'payment_id',p.id,
                            'payment_status',p.status,
                            'payment_type',p.payment_type,
                            'payable_amount',p.amount
                        )
                        ORDER BY p.created_at DESC
                        
                    ) 
                    FROM payments p
                    WHERE p.order_id = o.id
                ),
                '[]'::JSON
                ) AS payment_record,

                COALESCE((
                    SELECT JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'product_name',oi.product_name,
                            'order_item_id',oi.id,
                            'variant_id',oi.variant_id,
                            'quantity',oi.quantity,
                            'variant_snapshot',oi.variant_snapshot

                        )
                        ORDER BY oi.created_at DESC
                        
                    ) 
                    FROM order_items oi
                    WHERE oi.order_id = o.id
                ),'[]'::JSON) as order_items

                FROM orders o 
                JOIN users u ON o.user_id = u.id
                WHERE o.id=$1    
        `,[order_id]
    );

    if(order.rowCount===0){
        throw new ApiError(
            404,
            "order not found"
        )
    }

    return order.rows[0] ||null;
};


export const dispatchOrder = async (order_id) => {

    
    const result = await pool.query(
        `UPDATE orders
         SET status = 'out-for-delivery'
         WHERE id = $1
           AND status = 'placed'
         RETURNING id, user_id, status, created_at`,
        [order_id]
    );

    if (result.rowCount === 0) {
        const orderExists = await pool.query(
            `SELECT id FROM orders WHERE id = $1`,
            [order_id]
        );

        if (orderExists.rowCount === 0) {
            throw new ApiError(404, "Order not found");
        }

        throw new ApiError(409, "Order cannot be dispatched in its current status");
    }
    console.log("Find")
    return result.rows[0];
};






export const deliverOrder = async (order_id) => {

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        //lock on orders
        const orderResult = await client.query(
            `SELECT id,status 
             FROM orders 
             WHERE id=$1 
             FOR UPDATE`,
            [order_id]
        );
        
        if(orderResult.rowCount===0){
            throw new ApiError(404,"Order not found");
        }
        
        const order = orderResult.rows[0];

        if (order.status !== 'out-for-delivery') {
            throw new ApiError(
                409,
                "Order cannot be delivered in its current status"
            );
        }


        const paymentResult = await client.query(
            `SELECT id,status,payment_type
             FROM payments 
             WHERE order_id=$1
             FOR UPDATE`,
             [order_id]
        );

        if (paymentResult.rowCount === 0) {
            throw new ApiError(409, "Payment record not found");
         }

         const payments = paymentResult.rows;

         const paymentType = payments[0].payment_type;
         
         let confirmedPaymentId = null; 

         if(paymentType==='COD'){
            
            const codPayment = payments.find(
                payment=>payment.payment_type==='COD'
            );

            if (!codPayment) {
                throw new ApiError(409, "COD payment not found");
            }

            // Confirm COD payment upon delivery
            if (codPayment.status === 'pending') {

                const updatedPayment = await client.query(
                    `UPDATE payments
                     SET status = 'confirmed'
                     WHERE id = $1
                       AND status = 'pending'
                     RETURNING id`,
                    [codPayment.id]
                );

                confirmedPaymentId = updatedPayment.rows[0].id;

            } else if (codPayment.status === 'confirmed') {
                confirmedPaymentId = codPayment.id;
            } else {
                throw new ApiError(
                    409,
                    "COD payment cannot be confirmed"
                );
            }

         }else if(paymentType==="ONLINE") {
               
            // Any successful confirmed payment makes the order paid.
            const confirmedPayment = payments.find(
                payment =>
                    payment.payment_type === 'ONLINE' &&
                    payment.status === 'confirmed'
            );

            if (!confirmedPayment) {
                throw new ApiError(
                    409,
                    "Cannot deliver an order without confirmed payment"
                );
            }

            confirmedPaymentId = confirmedPayment.id;
        }else{
            throw new ApiError(409, "Invalid payment type");
        }

        const updatedOrder = await client.query(
            `UPDATE orders
             SET status = 'delivered'
             WHERE id = $1
               AND status = 'out-for-delivery'
             RETURNING id, user_id, status`,
            [order_id]
        );

        if (updatedOrder.rowCount === 0) {
            throw new ApiError(409, "Order delivery failed");
        }


        // 6. Commit transaction
        await client.query('COMMIT');
        transactionStarted = false;


        return {
            order: updatedOrder.rows[0],
            confirmed_payment_id: confirmedPaymentId
        };

    } catch (error) {

        if (transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error("Rollback failed:", rollbackError);
            }
        }

        throw error;

    } finally {
        client.release();
    }
};

