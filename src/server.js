import dotenv from "dotenv";
import express from "express";
import {connectDB} from "./config/db.js";
import passport from "passport";
import session from "express-session";
import cors from "cors";


dotenv.config();

//  passport configuration
import "./config/passport.js";
import authRoutes from "./routes/auth.js";
 
const app = express();
const PORT = process.env.PORT || 5001;

connectDB();

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Parse JSON payloads
app.use(express.json());

app.use(
    session({
        secret: process.env.JWT_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: process.env.NODE_ENV === "production",
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        }
    })
)

app.use(passport.initialize());
app.use(passport.session());

app.use("/auth", authRoutes);

app.listen(PORT, () => {
    console.log(`Server started on Port: ${PORT}`);
});

