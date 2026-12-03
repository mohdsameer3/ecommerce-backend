
export const up = (pgm) => {
    pgm.sql(
        `
        CREATE TABLE order_items(
                id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),

                order_id UUID NOT NULL REFERENCES orders(id)
                    ON DELETE CASCADE,

                variant_id UUID REFERENCES variants(id)
                    ON DELETE SET NULL,
                
                quantity INT NOT NULL CHECK(quantity>0),

                product_name VARCHAR(255) NOT NULL,

                unit_price NUMERIC(10,2) NOT NULL CHECK(unit_price>=0),

                variant_snapshot JSONB NOT NULL
                    CHECK (jsonb_typeof(variant_snapshot)='object'),
                
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),


                UNIQUE(order_id,variant_id)

        )
        `
    )
};


export const down = (pgm) => {
    pgm.sql(
        `DROP TABLE order_items`
    )
};
