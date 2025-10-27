const jwt=require('jsonwebtoken')
require('dotenv').config()
exports.authuser=(req,res,next)=>{
    console.log("auth user middleware triggered");
    console.log("data : " ,req.headers.authorization);
    
    const token=req.cookies?.token ||req.headers.authorization?.split(' ')[1]
    if(!token){
        return res.status(400).json({message:"authentication required"})
    }
    try {
        const verified=jwt.verify(token,process.env.secretkey)
        req.user=verified
        next()
    } catch (error) {
         res.status(500).json({message:error.message})
    }
}

exports.authorizeRoles=(...roles)=>{
    console.log(roles)
    return (req,res,next)=>{
        if(!req.user){
            return res.status(400).json({message:"please login"})
        }
        if(!roles.includes(req.user.usertype)){
             res.status(400).json({message:"Access denied"})
        }
        next()
    }
}