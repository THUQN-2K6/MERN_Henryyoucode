require('dotenv').config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const PORT = 5000;
const authRouter = require('./router/auth')
const postRouter = require('./router/post')
const connentDB = async () => {
  try {
    await mongoose.connect(
      `mongodb+srv://quachthu390_db_user:quachthu390_db@cluster0.pikgksh.mongodb.net//mern-learnit`
    );

    console.log("MongoDB connected");
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

connentDB();

app.use (express.json());
app.use("/api/auth",authRouter)
app.use("/api/posts",postRouter)


//mongodb+srv://quachthu390_db_user:quachthu390_db@cluster0.pikgksh.mongodb.net/mern-learnit
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
