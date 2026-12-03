import pool from '../config/pool.config.js'
import ApiError from '../utils/errorClass.utils.js';

// * performs category check
export const categoryExists = async (category_id) => {
    const sql_query = `
        SELECT 1
        FROM categories
        WHERE id = $1
        LIMIT 1;
    `;

    const result = await pool.query(sql_query, [category_id]);

    return result.rowCount > 0;
};


//* Admin Operation
export const createProducts = async (name, description, category_id, variants) => {

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        
        await client.query('BEGIN');
        
        transactionStarted = true;

        const product = await client.query(`
            insert into products(name,description,category_id) values 
            ($1,$2,$3) Returning *;
            `,
            [name, description, category_id]
        );

        const createdProduct = product.rows[0];
        const createdVariants = [];

        for (const element of variants) {

            const variant = await client.query(`
            insert into variants(price,stock,sku,product_id,attributes) values 
            ($1,$2,$3,$4,$5) Returning *;
            `, [
                element.price,
                element.stock,
                element.sku,
                product.rows[0].id,
                element.attributes
            ]
            );

            createdVariants.push(variant.rows[0]);
        };

        await client.query('COMMIT');
        transactionStarted=false;

        return {
            ...createdProduct,
            variants: createdVariants
        }


    } catch (error) {
        if(transactionStarted){
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error("Transaction rollback failed:", rollbackError);
            }
        }
        throw error
    } finally {
        client.release();
    }
};


//* Browsing
export const getProducts = async (queryList, limit, page) => {

    const allowedFilters = ["category_id", "name"];

    const fields = Object.keys(queryList);

    const invalidFields = fields.filter(
        field => !allowedFilters.includes(field)
    );

    if (invalidFields.length > 0) {
        throw new Error(
            `Invalid filters: ${invalidFields.join(", ")}`
        );
    }

    const values = [];

    const filters = fields.map((field, indx) => {

        values.push(
            field === "name"
                ? `%${queryList[field]}%`
                : queryList[field]
        );
        if (field === "name") {
            return `p.name ILIKE $${indx + 1}`;
        }
        return `p.${field} = $${indx + 1}`;
    });

    const whereClause = filters.length
        ? `WHERE ${filters.join(" AND ")}`
        : "";

    const totalProduct = await pool.query(
        `select count(*) as totalProducts from products p ${whereClause} `,
        values
    );

    const limitPlaceHolder = values.length + 1;
    const offsetPlaceHolder = values.length + 2;

    const offset = (page - 1) * limit;
    values.push(limit, offset)

    const products = await pool.query(`
                with paginated_products AS (
                      SELECT
                        p.id,
                        p.name,
                        p.description,
                        p.category_id,
                        p.created_at
                    FROM products p
                     ${whereClause}
                    ORDER BY p.created_at DESC, p.id
                    LIMIT $${limitPlaceHolder} 
                    OFFSET $${offsetPlaceHolder}
                )
                select 
                     p.id AS product_id,
                        p.name AS product_name,
                        p.description,
                        c.name AS category,
                        v.id AS variant_id,
                        v.price,
                        v.sku,
                        v.stock,
                        v.attributes
                    from paginated_products p 
                    left join categories c on p.category_id = c.id
                    left join variants v on p.id = v.product_id
                    ORDER BY p.created_at DESC, p.id, v.id;
            `, values);


    return {
        products,
        totalProduct
    }

};


//* product by id
export const getProduct = async (product_id) => {


    const sql_query = `with product_by_id AS(
                         select 
                            p.id,
                            p.name,
                            p.description,
                            p.category_id,
                            p.created_at
                            from products p
                            where p.id=$1
                         )
                        select 
                            p.id AS product_id,
                               p.name as product_name,
                               p.description,
                               c.name as category,
                               v.id AS variant_id,
                               v.price,
                               v.sku,
                               v.stock,
                               v.attributes
                            from product_by_id p 
                            left join categories c on p.category_id = c.id
                            left join variants v on p.id = v.product_id
                            ORDER BY p.created_at DESC, p.id, v.id
                        `
    const product = await pool.query(sql_query, [product_id]);

    return product;
};

//* update product
export const updateProduct = async (data, product_id) => {

    const fields = Object.keys(data);

    let values = [];

    const updates = fields.map((field, indx) => {
        values.push(data[field])
        return `${field} = $${indx + 1}`;
    });
    
    values.push(product_id);

    const sql_query = `update
                       products 
                       set ${updates.join(", ")} 
                       where id=$${values.length}
                       Returning *`;

    const product = await pool.query(sql_query,values);

    return product;

}


//*product deletion admin only;
export const deleteProduct = async (product_id) => {

    const sql_query = `delete from products where id =$1 Returning *;`;

    const product = await pool.query(sql_query, [product_id]);

    return product
};



// *create/add varinats to existing products
export const addVariants = async(product_id,variantsList)=>{

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;
            for(const variant of variantsList){

                const sql_query = `insert into 
                                variants(price,stock,sku,product_id,attributes)
                                values ($1,$2,$3,$4,$5) `;
                
                await client.query(
                    sql_query,
                    [
                        variant.price,
                        variant.stock,
                        variant.sku,
                        product_id,
                        variant.attributes
                    ]
                );

            }

        await client.query("COMMIT");
    
        transactionStarted = false;
        return true;

    
    } catch (error) {
        if(transactionStarted){
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.log(rollbackError)
            }
        }
        throw error;
    }finally{
        client.release();
    }
};



//* update existing variants by id
export const updateVariant = async(product_id,variant_id,variantList)=>{
    const fields = Object.keys(variantList);
    
    let values = [];

    const updates = fields.map((field,indx)=>{
        values.push(variantList[field]);
        return `${field} = $${indx+1}`
    });

    values.push(variant_id);
    values.push(product_id);

    const sql_query = `update variants 
                    set ${updates.join(", ")} 
                    where id=$${fields.length+1} and product_id=$${fields.length+2}
                    `;
    const result = await pool.query(sql_query,values);
    
    return result;
}


//* deletion of variants admin only
export const deleteVariants = async (variant_id, product_id) => {

    const client = await pool.connect();
    let transactionStarted = false

    try {

        await client.query("BEGIN");
        transactionStarted = true;

        const productResult = await client.query(`
                            select id from products 
                            where id=$1 
                            for update;`,
            [product_id]
        );

        if (productResult.rowCount === 0) {
            throw new ApiError(404, "Product not found")
        }

        const variantResult = await client.query(
            `delete from variants v where v.id=$1 and v.product_id=$2 Returning *;`,
            [variant_id, product_id]
        );

        if (variantResult.rowCount === 0) {

            throw new ApiError(
                404,
                "Variant not found for this product"
            )
        }

        const countResult = await client.query(
            `SELECT EXISTS (
                SELECT 1
                FROM variants
                WHERE product_id = $1
            ) AS has_variants`,
            [product_id]
        );

        if (!countResult.rows[0].has_variants) {
            throw new ApiError(
                400,
                "A product must have at least one variant"
            );
        }

        await client.query("Commit");

        transactionStarted = false;

        return variantResult;

    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Transaction rollback failed:", rollbackError);
            }
        }
        throw error

    } finally {
        client.release();
    }
};



