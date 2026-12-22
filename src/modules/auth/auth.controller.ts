import { Request, Response } from "express";
import { authService } from "./auth.service";

const loginUser=async(req:Request,res:Response)=>{
try{

    const result=await authService.loginUserIntoDb(req.body)


    res.status(200).json({
        success:true,
        message:"User login successfully",
        data:result
    })

}catch(err:any){
      res.status(500).json({
        success:false,
        message:err?.message,
        error:err
})
}
}

export const authController={
    loginUser
}