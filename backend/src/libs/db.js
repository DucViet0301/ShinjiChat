import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTION);
    console.log("Lien ket thanh cong CSDL")
  } catch (error) {
    console.log("Loi lien ket CSDL:", error);
    process.exit(1);
  }
}