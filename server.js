import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoutes.js";
import 'dotenv/config.js';
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import aiRouter from "./routes/aiRoute.js";
// import dotenv from 'dotenv';


// app config
const app = express();
const PORT = process.env.PORT || 10000;

// middlewares
app.use(express.json());
app.use(cors({ origin: "*" })); // to acccess backend from frontend

// ..db connection 
connectDB();

// api endpoints
app.use("/api/food", foodRouter);
app.use("/images",express.static("uploads"));
app.use("/api/user",userRouter);
app.use("/api/cart",cartRouter);
app.use("/api/order",orderRouter);
app.use("/api/ai", aiRouter);

app.get("/", (req, res) => {
  res.status(200).send("Hello World!");
});

app.listen(PORT, () => {

  console.log(`Server is running on http://localhost:${PORT}`);
});

//mongodb+srv://AnubhavAgrawal:8770281307@cluster0.qavk7zv.mongodb.net/?