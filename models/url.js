import mongoose from "mongoose";

const urlSchema = new mongoose.Schema({
    url: {

        type: String,
        required: true

    },
    uniquecode: {
        type: String,
        required: true,
        unique: true
    },
    clicks: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }


});

const url = Mongoose.model("url", urlSchema);
export default url;