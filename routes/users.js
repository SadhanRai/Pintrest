var express = require("express");
var router = express.Router();
const mongoose = require("mongoose");
const plm = require("passport-local-mongoose");

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/pintrest2");

// 🔁 Schema for User
const userSchema = new mongoose.Schema({
  username: {
    type: String,

    unique: true,
  },
  password: {
    type: String,
  },
  email: {
    type: String,
  },
  fullName: {
    type: String,
  },
  dp: {
    type: String,
    default: "", // You can set a default DP if needed
  },
  posts: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post", // 👈 Refers to Post model (create separately)
    },
  ],
});

userSchema.plugin(plm);
// ✅ Create and export the model
module.exports = mongoose.model("User", userSchema);
