export const up = (pgm) => {
    pgm.sql(`
        CREATE TABLE addresses (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

            user_id UUID NOT NULL
                REFERENCES users(id)
                ON DELETE CASCADE,

            address_line1 VARCHAR(255) NOT NULL
                CHECK (LENGTH(TRIM(address_line1)) > 0),

            address_line2 VARCHAR(255),

            city VARCHAR(100) NOT NULL
                CHECK (LENGTH(TRIM(city)) > 0),

            state VARCHAR(100) NOT NULL
                CHECK (LENGTH(TRIM(state)) > 0),

            postal_code VARCHAR(20) NOT NULL
                CHECK (LENGTH(TRIM(postal_code)) > 0),

            country VARCHAR(100) NOT NULL
                CHECK (LENGTH(TRIM(country)) > 0),

            phone_number VARCHAR(20) NOT NULL
                CHECK (LENGTH(TRIM(phone_number)) > 0),

            is_default BOOLEAN NOT NULL DEFAULT FALSE,

            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX addresses_user_id_idx
        ON addresses(user_id);

        CREATE UNIQUE INDEX addresses_one_default_per_user
        ON addresses(user_id)
        WHERE is_default = TRUE;
    `);
};

export const down = (pgm) => {
    pgm.sql(`
        DROP TABLE IF EXISTS addresses;
    `);
};