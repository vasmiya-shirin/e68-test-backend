const express=require('express')  //import express
const app=express() //object
require('dotenv').config()
const connectDb=require("./config/db")
const authroutes=require("./routes/authroutes")
var cors=require('cors')

app.use(cors({
  origin: "http://localhost:5173", // frontend URL
  credentials: true,               // allow cookies / authentication headers
}));


app.use(express.json())

connectDb()

//landing url
app.get("/",(req,res)=>{
    res.send("Welcome to student system")
})


app.use("/api/",authroutes)

app.listen(process.env.PORT,()=>{
    console.log(`Server running at http://localhost:${process.env.PORT}`)
})