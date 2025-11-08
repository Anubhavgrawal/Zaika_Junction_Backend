import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
// import Stripe from "stripe";
import Razorpay from "razorpay";
import crypto from "crypto";

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// placing user order from frontend
const placeOrder = async (req,res) => {

  // const frontend_url = "http://localhost:5173";

  try {
    // Create a new order
    const newOrder = new orderModel({
      userId: req.body.userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
    });

    // Save the order to the database
    await newOrder.save();
    await userModel.findByIdAndUpdate(req.body.userId,{ cartData:{} });


    //rozarpay payment gateway
    // test api key = rzp_test_Ra3QNRBTZAWfmj
    // test key secrate = bzWnhmnR10vTyD3ZnZNXRONH
    // const razorpay = new Razorpay({
    //   key_id: "rzp_test_Ra3QNRBTZAWfmj",
    //   key_secret: "bzWnhmnR10vTyD3ZnZNXRONH"
    // })

    // const options = {
    //   amount: req.body.amount,
    //   currency: "INR",
    //   receipt: "receipt#1",
    //   payment_capture: 1
    // }

    // const order = await instance.orders.create(options);
    // res.status(200).json({
    //   success: true,
    //   order,
    // });
    // console.log(req.body);



    // const line_items = req.body.items.map((item) => ({
    //   price_data:{
    //     currency:"inr",
    //     product_data:{name:item.name},
    //     unit_amount:item.price*100*80,
    //   },
    //   quantity:item.quantity
    // }));

    // line_items.push({
    //   price_data:{
    //     currency:"inr",
    //     product_data:{name:"Delivery Charges"},
    //     unit_amount:2*100*80,
    //   },
    //   quantity:1
    // })

    // const session = await stripe.checkout.sessions.create({
    //   line_items:line_items,
    //   mode:'payment',
    //   success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
    //   cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`
    // })

    // res.json({success:true,session_url:session.url});

    // Create a payment intent with Stripe
    // const paymentIntent = await stripe.paymentIntents.create({
    //   amount,
    //   currency: "usd",
    //   payment_method_types: ["card"]
    // });

    // Send the client secret to the frontend
    // res.status(200).json({ clientSecret: paymentIntent.client_secret });



    const instance = new Razorpay({
      key_id:process.env.RAZORPAY_KEY_ID,
      key_secret:process.env.RAZORPAY_KEY_SECRET,
    })

    const options = {
      amount:req.body.amount*100,
      currency:"INR",
      receipt:"receipt#1",
    };

    instance.orders.create(options,(error,order)=>{
      if(error){
        console.log(error);
        return res.status(500).json({message:"error in creating instance"});
      }
      res.status(200).json({data:order});
    })

  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

const placeOrderCod = async (req,res)=>{
  try{
    
    console.log("inside try block");
     // Create a new order
    const newOrder = new orderModel({
      userId: req.body.userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
    });

    // Save the order to the database
    await newOrder.save();
    await userModel.findByIdAndUpdate(req.body.userId,{ cartData:{} });
  }catch(error) {
    console.error("Error placing cod order:", error);
  }
  res.json({success:true,message:"pay on cod"});
}

const verifyOrder = async (req,res) => {
  try{
    const {razorpay_order_id,razorpay_payment_id,razorpay_signature,orderId} = req.body;
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expected_sign = crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET)
    .update(sign.toString())
    .digest("hex");

    if(razorpay_signature === expected_sign){
    await orderModel.findByIdAndUpdate(orderId,{payment:true});
    return res.json({success:true,message:"Paid"});

    }
    else{
      await orderModel.findByIdAndDelete(orderId);
      return res.json({success:false,message:"Not Paid"});
    }
  }catch (error){
    console.log("error in verification",error);
  }
  
  
  // const success = "true";
  // console.log("inside verify order",req.body);
  // try{
  //   if(success == "true"){
  //     await orderModel.findByIdAndUpdate(orderId,{payment:true});
  //     res.json({success:true,message:"Paid"});
  //   }
  //   else{
  //     await orderModel.findByIdAndDelete(orderId);
  //     res.json({success:false,message:"Not Paid"});
  //   }
  // } catch (error) {
  //   console.error("Error verifying order:", error);
  //   res.status(500).json({success:false, error: "Internal server error" });
  // }
}

//users orders for frontend
const usersOrder = async (req,res) => {
  try{
    const orders = await orderModel.find({userId:req.body.userId});
    res.json({success:true,data:orders});
  } catch (error) {
    console.log(error);
    res.json({success:false,message:"error"});
  }
}

//listing orders for adimin panel
const listOrders = async (req,res) => {
  try{
    const orders = await orderModel.find({});
    res.json({success:true,data:orders});
  } catch (error) {
    console.log(error);
    res.json({success:false,message:"error"});
  }
}

//api for updating order status
const updateStatus = async (req,res) => {
  const {orderId, status} = req.body;
  try{
    await orderModel.findByIdAndUpdate(orderId,{status});
    res.json({success:true,message:"Order status updated"});
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({success:false, error: "Internal server error" });
  }
}

export {placeOrder, verifyOrder , usersOrder , listOrders, updateStatus, placeOrderCod};