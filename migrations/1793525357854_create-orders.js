
export const up = (pgm) => {

    pgm.sql(
            `CREATE TABLE  orders(
                    id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),

                    user_id UUID NOT NULL REFERENCES users(id)
                        ON DELETE CASCADE,
                    
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                    status VARCHAR(100) NOT NULL 
                        CHECK (status IN ('placed','out-for-delivery','cancelled','delivered'))
                        DEFAULT 'placed',
                    
                    address_snapshot JSONB NOT NULL 
                        CHECK (jsonb_typeof(address_snapshot) = 'object'),

                    shipping_fee NUMERIC(10,2) NOT NULL CHECK(shipping_fee>=0) DEFAULT 0,

                    total_amount NUMERIC(10,2) NOT NULL CHECK(total_amount>=0)
            )`
    )
};

export const down = (pgm) => {
    pgm.sql(
        `DROP TABLE orders`
    )
};
