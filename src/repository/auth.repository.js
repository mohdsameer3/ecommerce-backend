import pool from '../config/pool.config.js';
import bcrypt from 'bcrypt'
import ApiError from '../utils/errorClass.utils.js';


export const signUp = async (name, email, password) => {

    //* Check for an existing email, ignoring capitalization.
    const isEmailExists = await pool.query(
        `SELECT id
         FROM users
         WHERE LOWER(email) = LOWER($1)`,
        [email]
    );

    if (isEmailExists.rowCount !== 0) {
        throw new ApiError(409, "Email already exists");
    }

    //* Hash the password before storing it.
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    //* The unique database index handles concurrent duplicate signups.
    //* Any PostgreSQL error propagates to the global error handler.

    const user = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, role`,
        [name, email, hashedPassword]
    );

    return user.rows[0];
};

export const login = async(email,password)=>{
    
    const result = await pool.query(
        `select id,name,email,role, password_hash  
            from users 
            where lower(email) = lower($1)`,
        [email]
    );

    if(result.rowCount===0){
        throw new ApiError(
            401,
            "Invalid Email or password "
        )
    }
    const user = result.rows[0];

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if(!isPasswordValid){
        throw new ApiError(
            401,
            "Invalid Email or password "
        )
    }

    const {password_hash,...safeUser} = user;

    return safeUser;
}

