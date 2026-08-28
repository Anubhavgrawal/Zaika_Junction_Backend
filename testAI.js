import "dotenv/config";
import connectDB from "./config/db.js";
import { searchFood } from "./controllers/aiController.js";

await connectDB();

const foods = await searchFood({
  maxPrice: 300
});

console.log("FOODS FOUND:", foods);
process.exit();