

export const up = (pgm) => {
    pgm.sql(`
        CREATE TABLE categories (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL UNIQUE
        );

        INSERT INTO categories (name) VALUES 
            ('Electronics'),('Clothing');
        `)
};

export const down = (pgm) => {
    pgm.sql(`
        DROP TABLE categories
        `)
};
