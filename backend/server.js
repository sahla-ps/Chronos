const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./config/db')

const cookieParser = require("cookie-parser");

//Routes
const userRoutes = require("./routes/userRoutes");
const addressRoutes = require("./routes/addressRoutes");
const cartRouter = require("./routes/cartRouter");
const wishlistRouter = require("./routes/wishlistRouter");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const brandRoutes = require("./routes/brandRoutes");
const orderRoutes = require("./routes/orderRoutes");


const app = express()

//DB 
connectDB()



const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

//middleware
app.use(express.json());
app.use(cookieParser());


//test api
app.use("/user", userRoutes);
app.use("/user/addresses", addressRoutes);
app.use("/cart", cartRouter);
app.use("/wishlist", wishlistRouter);
app.use("/products", productRoutes);
app.use("/categories", categoryRoutes);
app.use("/brands", brandRoutes);
app.use("/orders", orderRoutes);

app.get('/', (req,res) => {
    console.log("Chronos backend")
})

//start server

const PORT = process.env.PORT || 5000

app.listen(PORT,() => {
    console.log(`server running on port ${PORT}`)
})