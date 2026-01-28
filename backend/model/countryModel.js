import mongoose from "mongoose";

const countrySchema = mongoose.Schema({
    countryName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    countryCode: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }

}, { timestamps: true });

export default mongoose.model("country", countrySchema);