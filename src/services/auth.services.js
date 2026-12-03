import * as authRepository from "../repository/auth.repository.js"
import jwt from "jsonwebtoken"


export const signUp = async(body)=>{

    const {name,email,password} = body;

    const normalizeEmail = email.toLowerCase().trim();

    const result = await authRepository.signUp(name,normalizeEmail,password);

    return result;


};


export const login = async(body)=>{
    
    const {email,password} = body;

    const normalizeEmail = email.toLowerCase().trim();

    const user = await authRepository.login(normalizeEmail,password);

    const token = jwt.sign(
        {id:user.id},
        process.env.JWT_SECRET,
        {expiresIn:'2h'},
    );

    

    return {user,token};


};


export const logout = async () => {
    return true;
};