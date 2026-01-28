import express from "express";
import connectDB from "./config/db.js";
import User from "./model/userModel.js";
import cors from "cors";
import dotenv from "dotenv";
import userRoutes from "./route/userRoutes.js";
import countryRoutes from "./route/countryRoutes.js";
import stateRoutes from "./route/stateRoutes.js";
import cityRoutes from "./route/cityRoutes.js";
import categoryRoutes from "./route/categoryRoutes.js";
import brandRoutes from "./route/brandRoutes.js";
import productRoutes from "./route/productRoutes.js";
import colorRoutes from "./route/colorRoutes.js";
import sizeRoutes from "./route/sizeRoutes.js";
import varientRoutes from "./route/varientRoutes.js";
import wishlistRoute from "./route/wishlistRoutes.js";
import cartRoutes from "./route/cartRoutes.js"
import path from "path";
const app = express();
dotenv.config();
const PORT = process.env.PORT || 5000;

connectDB();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));
app.use('/reports', express.static("reports"));

app.use('/api/users', userRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/country', countryRoutes);
app.use('/api/state', stateRoutes);
app.use('/api/city', cityRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/brand', brandRoutes);
app.use('/api/product', productRoutes);
app.use('/api/color', colorRoutes);
app.use('/api/size', sizeRoutes);
app.use('/api/variant', varientRoutes);
app.use("/api/wishlist", wishlistRoute);

app.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}`);
})