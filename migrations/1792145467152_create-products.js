
export const up = (pgm) => {
    pgm.sql(`
            CREATE TABLE products (
                    id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
                    name VARCHAR(255) NOT NULL CHECK (LENGTH(TRIM(name)) > 0),
                    description TEXT,
                    category_id INT NOT NULL REFERENCES categories(id),
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()

            );
        `)
};

export const down = (pgm) => {
    pgm.sql(`
        DROP TABLE products
    `)
};
