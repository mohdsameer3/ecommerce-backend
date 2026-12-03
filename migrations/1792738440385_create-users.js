
export const up = (pgm) => {
    pgm.sql(`
            CREATE TABLE users (
                    id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) NOT NULL,
                    password_hash TEXT NOT NULL,
                    role VARCHAR(255) NOT NULL CHECK(role in ('admin','user')) DEFAULT 'user',
                    profile_picture TEXT,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            CREATE UNIQUE INDEX users_email_lower_unique
            ON users (LOWER(email));
            
        `)
};


export const down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS users`)
};
