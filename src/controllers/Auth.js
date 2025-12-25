const User = require("../models/User");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const OTP = require("../models/OTP");
const otpTemplate = require("../mail/templates/emailVerificationTemplate")
const mailSender = require("../utils/mailSender")
const otpGenerator = require("otp-generator")

// signup
exports.sendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if(!email) {
            return res.status(400).json({ message: "Email is required" });
        }
           // check if user is already exist;
    console.log("send otp 1");
    const checkUserPresent= await User.findOne({email});
console.log("send otp2");
    // if already exist the return a response

    if(checkUserPresent){
        return res.status(401).json({
            success:false,
            message:"User already registered",
        })
    }
    console.log("send otp 3");
    
        //generate  OTP
        var otp= otpGenerator.generate(6,{
            upperCaseAlphabets:false,
            lowerCaseAlphabets:false,
            specialChars:false,

        });
        console.log("OTP generated:", otp);
        // let result= await OTP.findOne({otp:otp});
        // while(result){
        //     otp=otpGenerator.generate(6,{
        //         upperCaseAlphabets:false,
        //         lowerCaseAlphabets:false,
        //         specialChars:false,

        //     })
        // }
        const otpPayload={email, otp};

        //create an entry  for OTP
        console.log("here is error")
        const otpBody= await OTP.create(otpPayload);
            console.log("OTPBody",otpBody);



  const emailResponse = await mailSender(
                email,
                "OTP sent successfully",
                otpTemplate(
                  otp
                )
              )
              console.log("after sending otp")
              console.log(emailResponse)


            // return response successfull
            return res.status(200).json({
                success:true,
                message:'OTP Sent Successfully',
                otp,
            })


    }
    catch (error) {
        console.error("Error in sendOTP:", error);
        return res.status(500).json({ 
            success: false,
            message: "Internal server error",
            error: error.message 
        });
    }
}

exports.signUp = async (req, res) => {
    try {
        const { email, password,otp } = req.body;
        if(!email || !password || !otp) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(401).json({ message: "User already registered" });
        }
 
        const recentOtp = await OTP.findOne({ email }).sort({ createdAt: -1 });
        if(!recentOtp){
            //OTP not found
            return res.status(403).json({
                success:false,
                message:"OTP not found. Please request a new OTP."
            })
        }

        if(otp !== recentOtp.otp){
            return res.status(400).json({
                success:false,
                message:"Invalid OTP"
            })
        }
        const hashedPassword= await bcrypt.hash(password,10);
        const user= await User.create({ email, password:hashedPassword });
        user.password = undefined;
        return res.status(200).json({
            success:true,
            message:"User is Registered Successfully",
            user,
        })


    } catch (error) {
        console.error("Error in signUp:", error);
        return res.status(500).json({ 
            success: false,
            message: "Internal server error",
            error: error.message 
        });
    }
}
// Login
exports.login = async (req, res) => {
    try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        return res.status(401).json({ message: "User not registered" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
        return res.status(401).json({
             message: "Invalid email or password" });
    }
    const payload = {
        id: user._id,
        email: user.email
    }
    const token = jwt.sign({ payload}, process.env.JWT_SECRET, { expiresIn: "1h" });
    user.password = undefined;
    return res.status(200).json({ 
        success:true,
        message: "Login successful", 
        token,
        user:user,
    });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
}