import express from "express";
import authMiddleware from "../middleware/auth.js";
import {placeOrderCod, placeOrder , verifyOrder , usersOrder,listOrders, updateStatus} from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/place-order-cod",authMiddleware,placeOrderCod);
orderRouter.post("/place-order",authMiddleware,placeOrder);
orderRouter.post("/verify",verifyOrder);
orderRouter.post("/userorders",authMiddleware,usersOrder);
orderRouter.get("/list",listOrders);
orderRouter.post("/status",updateStatus);


export default orderRouter;