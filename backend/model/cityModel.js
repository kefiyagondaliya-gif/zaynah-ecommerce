import mongoose from "mongoose";

const citySchema = mongoose.Schema({
    cityName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    cityCode: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    },
    country:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"country",
        required:true
    },
    state:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"state",
        required:true
    }

}, { timestamps: true });

export default mongoose.model("city", citySchema);