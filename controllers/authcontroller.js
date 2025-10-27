const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/usermodel")
require('dotenv').config()

exports.createUser = async (req, res) => {
  try {
    const { firstname, lastname, email, username, password, usertype } = req.body;

    // Validate input
    if (!firstname || !lastname || !email || !username || !password || !usertype) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Prevent duplicates
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Normalize role
    const role = usertype.toLowerCase();

    // Hash password
    const hashedpassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      firstname,
      lastname,
      email,
      username,
      password: hashedpassword,
      usertype: role,
    });

    await newUser.save();
    res.status(200).json({ message: "User registered successfully", user: newUser });

  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: error.message });
  }
}


exports.loginUser = async (req, res) => {
    try {
        const { email, username, password } = req.body
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: "User not found" })
        }
        const ismatch = await bcrypt.compare(password, user.password)
        if (!ismatch) {
            return res.status(400).json({ message: "Invalid password" })
        }
        const token = jwt.sign({
            id: user._id,
            username: user.username,
            usertype: user.usertype
        }, process.env.secretkey)

        const safeUser = {
            id: user._id,
            username: user.username,
            usertype: user.usertype
        }
        res.cookie('token', token)
        return res.status(200).json({ message: "login Successfull", token,user:safeUser })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

exports.getprofile = (req, res) => {
    console.log(req.user)
    if(!req.user){
        return res.status(401).json({message:"Not authenticated"})
    }
    const {id,username,email,usertype}=req.user
    return res.status(200).json({ message: "success", user: {id,username,email,usertype} })
}

exports.admindashboard = (req, res) => {
    res.json({ message: `welcome Admin ,${req.user.username}` })
}

exports.commondashboard = (req, res) => {
    res.json({ message: `welcome user ,${req.user.username} --- i am a ${req.usertype}` })
}

exports.studentdashboard = (req, res) => {
    res.json({ message: `welcome Student ,${req.user.username} --- i am a ${req.usertype}` })
}

exports.logoutuser = (req, res) => {
    res.clearCookie('token')
    res.status(200).json({ message: "logged out successfully" })
}