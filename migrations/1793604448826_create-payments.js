
export const up = (pgm) => {
    pgm.sql(
        `CREATE TABLE payments(
            id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),

            order_id UUID NOT NULL REFERENCES orders(id)
                ON DELETE RESTRICT,

            amount NUMERIC(10,2) NOT NULL  CHECK(amount >= 0),

            status VARCHAR(100) NOT NULL 
                CHECK (status IN ('pending','confirmed','failed'))
                    DEFAULT 'pending',

            payment_type VARCHAR(100) NOT NULL 
                CHECK (payment_type IN ('COD','ONLINE')),
            
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        `
    )
};



export const down = (pgm) => {
    pgm.sql(
        `DROP TABLE payments`
    )
};
