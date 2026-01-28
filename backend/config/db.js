import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB=()=>{
    try {
        console.log(process.env.MONGO_URI);
        
        const conn=mongoose.connect(process.env.MONGO_URI);
        console.log("MONGODB CONNECTED SUCCESSFULLY");
    } catch (error) {
        console.log(`Error in Mongodb ${error}`);
    }
}
export default connectDB;