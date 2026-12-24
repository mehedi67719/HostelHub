import { Request, Response } from "express";
import { z } from "zod";
import { userService } from "./user.service";

const registerSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters.").max(128),
});

const createUser=async(req:Request,res:Response)=>{
try{
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            message: parsed.error.issues[0]?.message || "Invalid input!",
        });
    }

    const result=await userService.createUserintoDB(parsed.data)

    res.status(201).json({
        success:true,
        message:"profile created successfully",
        data:result.rows[0]
    })


}catch(err:any){
    if (err?.code === "23505") {
        return res.status(409).json({
            success: false,
            message: "An account with this email already exists!",
        });
    }
    res.status(500).json({
        success:false,
        message:err?.message,
        error:err
    })
}
}


export const userController={
    createUser
}