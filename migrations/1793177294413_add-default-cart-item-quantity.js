
export const up = (pgm) => {
    pgm.sql(
        `ALTER TABLE cart_items
         ALTER COLUMN quantity SET DEFAULT 1;
        `
    )
};

export const down = (pgm) => {
    pgm.sql(
        `ALTER TABLE cart_items 
         ALTER COLUMN qunatity DROP DEFAULT;
        `
    )
};
