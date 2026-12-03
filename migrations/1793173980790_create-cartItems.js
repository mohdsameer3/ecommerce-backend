
export const up = (pgm) => {
    pgm.sql(
        `CREATE TABLE cart_items(
                id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),

                cart_id UUID NOT NULL 
                    REFERENCES carts(id) ON DELETE CASCADE,

                variant_id UUID NOT NULL 
                    REFERENCES variants(id) ON DELETE CASCADE,

                quantity INT NOT NULL CHECK(quantity > 0),
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                CONSTRAINT unique_cart_variant
                         UNIQUE(cart_id,variant_id)
        );`
    )

};




export const down = (pgm) => {
    pgm.sql(
        `DROP TABLE cart_items;`
    )
};
