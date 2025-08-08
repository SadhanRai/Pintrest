const mongoose = require("mongoose");
const user = require("./users");

const postSchema = new mongoose.Schema({
  postText: {
    type: String,
    required: true,
    trime: true, // Ensure no leading/trailing spaces
  },
  createdAt: {
    type: Date,
    default: Date.now, // Automatically set to current date/time
  },
  likes: {
    type: Array,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: user, // Reference to the User model
  },
  image: {
    type: String,
  },
});

const Post = mongoose.model("Post", postSchema);
module.exports = Post;
