
export const up = (pgm) => {
    pgm.sql(`
            CREATE TABLE variants (
                    id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
                    price Numeric(10,2) not null check(price>0),
                    stock INT NOT NULL  CHECK(stock>=0),
                    sku VARCHAR(100) NOT NULL UNIQUE,
                    product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,

                    attributes JSONB NOT NULL,
                        
                    CONSTRAINT check_attributes_object_not_empty
                        CHECK (
                            jsonb_typeof(attributes) = 'object'
                            AND attributes <> '{}'::jsonb
                        ),

                     CONSTRAINT unique_product_variant_attributes
                     UNIQUE (product_id, attributes)

                    

            );
        `)
};

export const down = (pgm) => {
    pgm.sql(`DROP TABLE variants`)
};
