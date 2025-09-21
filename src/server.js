import express from "express";
import {connectDB} from "./config/db.js";
import dotenv from "dotenv";
import passport from "passport";
import session from "express-session"


dotenv.config();
 
const app = express();
const PORT = process.env.PORT || 5001;

connectDB();

app.listen(PORT, () => {
    console.log("Server started on Port:", PORT);
});

