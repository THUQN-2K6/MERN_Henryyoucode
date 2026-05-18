require('dotenv').config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require('cors');
const PORT = process.env.POST || 5000;
const authRouter = require('./router/auth')
const postRouter = require('./router/post')
const connectDB = async () => {
  try {
    await mongoose.connect(
      `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.pikgksh.mongodb.net/moi`
    );

    console.log("MongoDB connected");
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

connectDB();

app.use(cors());
app.use(express.json());
app.use("/api/auth",authRouter)
app.use("/api/posts",postRouter)
app.use("/api/categories", require('./router/category'))


//mongodb+srv://quachthu390_db_user:quachthu390_db@cluster0.pikgksh.mongodb.net/mern-learnit
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
