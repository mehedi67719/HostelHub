import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from 'jsonwebtoken'
import config from "../config/inex";
import { pool } from "../db";


const auth=async(req:Request,res:Response,next:NextFunction)=>{
    const token=req.headers.authorization;

    if(!token){
        res.status(401).json({
            success:false,
            message:"Unauthorized access !"
        })
    }

    const decode=jwt.verify(token as string,config.jwt_secret) as JwtPayload


    const user=await pool.query(`
        SELECT * FROM Users WHERE email=$1
        `,[decode.email])



        // console.log(user.rows[0])


        if(user.rowCount===0){
            res.status(404).json({
                success:false,
                message:"User not found!"
            })
        }

         if(user.rows[0].isBlocked===true){
            res.status(404).json({
                success:false,
                message:"forbiddenr!"
            })
        }




    next()
}

export default auth