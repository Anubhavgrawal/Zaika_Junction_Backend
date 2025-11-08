import foodModel from "../models/foodModel.js";
import fs from 'fs';

// add food item

const addFood = async (req,res)=>{
  console.log(req);
  let image_filename = `${req.file ? req.file.filename : null}`;

  const food = new foodModel({
    name:req.body.name,
    description:req.body.description,
    category:req.body.category,
    price:req.body.price,
    image:image_filename
  })
  try {
    await food.save();
    res.status(201).json({
      success: true,
      message: "Food item added successfully",
      data: food
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add food item",
      error: error.message
    });
  }
}

// all food list
const listFood = async (req,res)=>{
  try{
    const foods = await foodModel.find({});
    res.json({success:true, data:foods});
  } catch(err){
    console.log("error in food list",err);
    res.json({success:false, message:err.message});
  }
}

//remove food item
//maybe it is not working properly
const removeFood = async (req,res)=>{
  try{
    const food = await foodModel.findById(req.body._id);
    fs.unlink(`uploads/${food.image}`,()=>{});//dlt img from folder
    await foodModel.findByIdAndDelete(req.body._id);
    res.json({success:true, message:"Food item removed"});
  } catch(error){
    console.log(error);
    res.json({success:false, message:error.message});
  }
}

export {addFood,listFood,removeFood};