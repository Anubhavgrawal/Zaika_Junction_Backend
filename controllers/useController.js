import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

// user login
const loginUser = async (req,res) => {
  const {email,password} = req.body;
  try{
    const user =  await userModel.findOne({email});

    if(!user){
      return res.json({success:false, message:"User does not exist"});
    }
    const isMatch = await bcrypt.compare(password,user.password);
    if(!isMatch){
      return res.json({success:false, message:"Incorrect password"});
    }
    const token = createToken(user._id);
    res.status(200).json({success:true, token});
  } catch (err){
    console.log(err);
    res.status(500).json({success:false, message:"Internal server error"});
  }
}

const createToken = (id) => {
  return jwt.sign({id},process.env.JWT_SECRET)
}

//register user
const registerUser = async (req,res) => {
  const {name,email,password} = req.body;
  try{
    //checking is user already exist or not
    const exists = await userModel.findOne({email});
    if(exists){
      return res.json({success:false, message:"User already exists"});
    }

    //validating email and password
    if(!validator.isEmail(email)){
      return res.json({success:false, message:"Invalid email"});
    }
    if(password.length<8){
      return res.json({success:false, message:"Password must be at least 8 characters"});
    }

    //hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);
    const newUser = new userModel({
      name: name,
      email: email,
      password: hashedPassword
    });
    const user = await newUser.save();   
    const token = createToken(user._id);
    res.status(201).json({success:true, token });

  } catch(err){
    console.log(err);
    res.status(500).json({success:false, message:"Internal server error"});
  }
}

export { loginUser, registerUser };
