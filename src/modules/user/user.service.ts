import bcrypt from "bcryptjs";
import { pool } from "../../db"

const createUserintoDB=async(payload:any)=>{

    // console.log(payload)

    const {name,email,password}=payload;

    const hashpassword=await bcrypt.hash(password, 10)

    


const result=await pool.query(`
    INSERT INTO Users(name,email,password,role) VALUES
    ($1,$2,$3,'Student') RETURNING *
    `,[name.trim(),email.toLowerCase().trim(),hashpassword])


    delete result.rows[0].password


    return result
}


export const userService={
    createUserintoDB
}