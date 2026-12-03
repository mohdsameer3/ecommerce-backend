import pool from "../config/pool.config.js";
import ApiError from "../utils/errorClass.utils.js";



export const simulatePayment = async (user_id, payment_id, payment_status) => {

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const lockOnPayment = await client.query(
            `Select 
                id,
                order_id,
                status,
                payment_type

                FROM payments
                WHERE id=$1 AND order_id IN (
                    SELECT id from orders where user_id = $2
                )
                FOR UPDATE;
            `,
            [payment_id, user_id]
        );

        if (lockOnPayment.rowCount === 0) {
            throw new ApiError(
                404,
                "payment not found"
            )
        }

        const status = payment_status === 'success' ?
            "confirmed" : "failed";

        if (lockOnPayment.rows[0].payment_type !== 'ONLINE') {
            throw new ApiError(
                400,
                "Invalid payment method"
            );

        }

        if (lockOnPayment.rows[0].status !== 'pending') {
            throw new ApiError(400, "Payment has already been processed");
        }


        const payment_result = await client.query(
            `UPDATE payments 
             SET status = $1 where id=$2 AND status='pending'
             RETURNING id, order_id, status, payment_type;`,
            [status, payment_id]
        );





        await client.query("COMMIT");
        transactionStarted = false;


        return payment_result.rows[0];



    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK")
            } catch (rollbackError) {
                console.log(rollbackError.message);

            }
        }
        throw error
    } finally {
        client.release()
    }
};


export const retryPayment = async (user_id, order_id) => {

    const client = await pool.connect();
    let transactionStarted = false;

    try {

        await client.query("BEGIN");
        transactionStarted = true;

        const lockOnOrder = await client.query(
            `Select id,status,total_amount
             FROM orders o where 
             o.user_id = $1 and o.id = $2
             FOR UPDATE`,
            [user_id, order_id]
        );

        if (lockOnOrder.rowCount === 0) {
            throw new ApiError(404, "Order not found");
        }

        if (lockOnOrder.rows[0].status !== 'placed') {
            throw new ApiError(400, "Payment retry is not allowed for this order");
        }

        const payment = await client.query(
            `SELECT status from payments
             where order_id = $1 
             order by created_at DESC, id DESC 
             LIMIT 1`,
            [order_id]
        );

        if (payment.rowCount === 0) {
            throw new ApiError(
                404,
                "NOT FOUND"
            )
        }

        if (payment.rows[0].status !== 'failed') {
            throw new ApiError(
                400,
                "Payment already procesed or ready to be processed"
            )
        }


        const amount = lockOnOrder.rows[0].total_amount;
        const newPaymentRecord = await client.query(
            `Insert into payments(order_id,amount,status,payment_type)
             Values ($1,$2,$3,$4)
             RETURNING id,order_id,amount,status,payment_type`,
            [order_id, amount, 'pending', 'ONLINE']
        );


        await client.query("COMMIT");
        transactionStarted = false;

        return newPaymentRecord.rows[0];


    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK")
            } catch (rollbackError) {
                console.log(rollbackError.message)
            }
        }
        throw error
    } finally {
        client.release();
    }
}