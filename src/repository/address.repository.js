import pool from "../config/pool.config.js";
import ApiError from "../utils/errorClass.utils.js";



export const addAddress = async (userId, address_line1, address_line2, city, state, postal_code, country, phone_number) => {

    const isExists = await pool.query('select id from addresses where user_id=$1', [userId]);
    let is_default = false;

    if (isExists.rowCount === 0) is_default = true;

    const sql_query =
        `insert into 
            addresses(user_id,address_line1,address_line2,
                        city,state,postal_code,country,phone_number,is_default
                    )
            values($1,$2,$3,$4,$5,$6,$7,$8,$9) Returning *;
            `;

    const result = await pool.query(
        sql_query,
        [userId, address_line1, address_line2, city, state, postal_code, country, phone_number, is_default]
    );

    return result.rows[0];
};



export const getAddresses = async (user_id) => {

    const sql_query = `
                    Select 
                        id,address_line1,address_line2,city,state,postal_code,
                        country,phone_number,is_default
                    from addresses where user_id = $1`;

    const addresses = await pool.query(sql_query, [user_id]);
    return addresses.rows;
};



export const deleteAddress = async (address_id, user_id) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        // 1. Lock the user row to serialize address changes.
        const userResult = await client.query(
            `SELECT id
             FROM users
             WHERE id = $1
             FOR UPDATE`,
            [user_id]
        );

        if (userResult.rowCount === 0) {
            throw new ApiError(404, "User Not Found");
        }

        // 2. Fetch and lock the requested address.
        const addressResult = await client.query(
            `SELECT id, is_default
             FROM addresses
             WHERE id = $1 AND user_id = $2
             FOR UPDATE`,
            [address_id, user_id]
        );

        if (addressResult.rowCount === 0) {
            throw new ApiError(404, "Address Not Found");
        }

        const address = addressResult.rows[0];

        // 3. Handle default-address replacement.
        if (address.is_default) {
            const replacement = await client.query(
                `SELECT id
                 FROM addresses
                 WHERE user_id = $1
                   AND id <> $2
                 ORDER BY created_at ASC, id ASC
                 LIMIT 1`,
                [user_id, address_id]
            );

            // Clear the existing default first to satisfy
            // a unique partial index on default addresses.
            await client.query(
                `UPDATE addresses
                 SET is_default = FALSE
                 WHERE id = $1 AND user_id = $2`,
                [address_id, user_id]
            );

            // Promote a replacement only if one exists.
            if (replacement.rowCount > 0) {
                await client.query(
                    `UPDATE addresses
                     SET is_default = TRUE
                     WHERE id = $1 AND user_id = $2`,
                    [replacement.rows[0].id, user_id]
                );
            }
        }

        // 4. Delete the address (default or non-default).
        const deleteResult = await client.query(
            `DELETE FROM addresses
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [address_id, user_id]
        );

        // 5. Commit the transaction.
        await client.query("COMMIT");
        transactionStarted = false;

        return deleteResult.rows[0];

    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                // Preserve the original error.
            }
        }

        throw error;
    } finally {
        client.release();
    }
};

