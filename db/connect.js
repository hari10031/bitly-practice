import mongoose from "mongoose";
//connect db
const connectDb = async () => {
    try {

        await mongoose.connect("mongodb://localhost:27017/urls")
    } catch (err) {
        console.log(err);
    }
}

export default connectDb;