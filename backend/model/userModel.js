import mongoose from "mongoose";

const Schema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    photo: { type: String, default: null },
    zip: { type: String, required: true, minlength: 6, maxlength: 6 },
    country: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "country",
        required: true
    },
    state: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "state",
        required: true
    },
    city: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "city",
        required: true
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }

},
    { timestamps: true },
);

const User = mongoose.model("User", Schema);

export default User;