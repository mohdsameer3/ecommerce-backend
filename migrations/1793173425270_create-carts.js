
//*Up
export const up = (pgm) => {
    pgm.sql(
        `CREATE TABLE carts (
                id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
                user_id UUID NOT NULL UNIQUE
                     REFERENCES users(id) ON DELETE CASCADE
                ,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );`
    );

};


//*Down
export const down = (pgm) => {
    pgm.sql(`DROP TABLE carts;`);
};
