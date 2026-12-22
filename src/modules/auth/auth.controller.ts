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



const googleLogin = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;

    const result = await authService.googleLoginIntoDb(credential);

    res.status(200).json({
      success: true,
      message: "Google login successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(401).json({
      success: false,
      message: err?.message,
    });
  }
};



const User = async (req: Request, res: Response) => {
  try {
    const result = req.user;

    res.status(200).json({
      success: true,
      message: "User data fetched successfully!",
      data: result,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Data could not be fetched!",
    });
  }
};

export const authController={
    loginUser,
    googleLogin,
    User
}