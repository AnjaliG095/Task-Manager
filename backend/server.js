require("dotenv").config();

const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");

const connectDB = require("./config/db");
const express= require("express");
const cors = require("cors");

const app = express();
//middleware
app.use(cors());
app.use(express.json());
app.use("/api/tasks", taskRoutes);
app.use("/api/auth", authRoutes);              
//creating a test api 
app.get("/",(req,res)=>{
    res.send("Task manager backend is running");
}
);
// Start the server
const startServer = async () => {

    await connectDB();  
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
};
startServer();