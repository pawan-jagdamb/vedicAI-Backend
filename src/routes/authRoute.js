const express = require("express");
const router = express.Router();

const {
    login,
    signUp,
    sendOTP,
    
  } = require("../controllers/Auth");

  router.post("/sendotp", sendOTP);
  router.post("/signup",signUp);
  router.post("/login",login);
  // Export the router for use in the main application
module.exports = router; 