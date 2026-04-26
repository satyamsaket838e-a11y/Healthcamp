import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import campRoutes from "./routes/campRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
   
// Middleware
app.use(express.json());

connectDB()


app.get('/', (req, res)=>{
   return res.send("api working")
})
                                    
// Routes 
app.use("/api/auth", authRoutes);
app.use("/api/camps", campRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/users", userRoutes);




// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));