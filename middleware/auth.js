import jwt from "jsonwebtoken"

const authMiddleware = async (req , res , next) => {
  // console.log(req.headers);
  
  const {token} = req.headers;
  if(!token){
    // console.log("auhtntication no token");
    return res.json({success:false, message:"No authentication token, access denied"});
  }
  try {
    // console.log("auhtntication start");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.body.userId = decoded.id;
    next();
    // console.log("auhtntication end")
  } catch (error) {
    // console.log("auhtntication no error");
    return res.json({success:false, message:"Invalid token, access denied"});
  }
}

export default authMiddleware;