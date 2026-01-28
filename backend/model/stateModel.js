import mongoose from "mongoose";

const stateSchema = mongoose.Schema({
    stateName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    stateCode: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    },
    country: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "country",
        required: true

    }

}, { timestamps: true });

export default mongoose.model("state", stateSchema);