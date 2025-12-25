const express = require("express");
const app = express();
const authRoute = require("./routes/authRoute");
const database= require("./config/database");
const dotenv= require("dotenv");
app.use(express.json());
database.connect();
app.use("/api/auth", authRoute);


// default route
app.get("/",(req,res)=>{
    return res.json({
        success:true,
        message:"Your server is running"
    })
})  


const PORT = process.env.PORT||4000;

app.listen(PORT, () => {
    console.log("Server is running on port ",PORT);
});