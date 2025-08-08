var express = require("express");
var router = express.Router();
const userModel = require("./users");
const postModel = require("./post");
const user = require("../../pintrest-backend/routes/users");

//----------------  AUTHENTICATION---------------

const passport = require("passport");
const localStrategy = require("passport-local");
passport.use(new localStrategy(userModel.authenticate()));

// ---------------------------------- MULTER-------------UPLOADS
const upload = require("./multer");

/* GET home page. */
router.get("/", function (req, res, next) {
  if (req.isAuthenticated()) {
    return res.redirect("/profile");
  }
  res.render("index", { title: "Express" });
});

router.get("/login", function (req, res, next) {
  const error = req.flash("error");
  console.log(req.flash("error"));
  res.render("login", { error });
});

// -----------------FOR DATA ASOCIATION-------------------

// router.get("/createuser", async function (req, res, next) {
//   const createuser = await userModel.create({
//     username: "john_doe",
//     password: "password123",
//     email: "sadhan@gmail.com",
//     fullName: "John Doe",
//     dp: "https://example.com/john_doe.jpg",
//     posts: [], // Initialize with an empty array
//   });
//   res.send(createuser);
// });

// router.get("/allusers", async function (req, res, next) {
//   const allusers = await userModel.find({}).populate("posts"); // Populate the posts field with post data
//   res.send(allusers);
// });

// router.get("/createpost", async function (req, res, next) {
//   const createpost = await postModel.create({
//     postText: "This is 2nd post with same user a sample post",
//     createdAt: new Date(), // Set current date/time
//     likes: [], // Initialize with an empty array
//     user: "688e23a8e1259d125cb22a5b", // Replace with a valid user ID
//   });
//   const user = await userModel.findById("688e23a8e1259d125cb22a5b");
//   user.posts.push(createpost._id); // Push the post ID to the user's posts array
//   await user.save(); // Save the user with the new post ID
//   res.send(createpost);
// });

// router.get("/allposts", async function (req, res, next) {
//   const allposts = await postModel.find({}).populate("user"); // Populate the user field with user details
//   res.send(allposts);
// });
// -------------------------------MULTER------------------
router.post(
  "/upload",
  isLoggedIn,
  upload.single("file"),
  async function (req, res, next) {
    if (!req.file) {
      return res.status(404).send("no files were given");
    }
    const user = await userModel.findOne({
      username: req.session.passport.user,
    });
    const postdata = await postModel.create({
      image: req.file.filename,
      postText: req.body.filecaption,
      user: user._id,
    });
    user.posts.push(postdata._id); //sending the post id to the user that they created
    await user.save();
    res.redirect("/profile");
  }
);

//  DELETE POST BY THE SELECTED ID -----------

router.post("/upload/delete/:postId", async (req, res) => {
  try {
    const postId = req.params.postId.trim(); // clean up ID

    const deletedPost = await postModel.findByIdAndDelete(postId);
    if (!deletedPost) {
      console.log("ID received:", postId); // debug
      return res.status(404).send("Post not found");
    }
    // this is for remove the post id from the userMethod yk what i am saying
    await userModel.findOneAndUpdate(
      { posts: postId },
      { $pull: { posts: postId } }
    );

    res.redirect("/profile");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting post");
  }
});

router.get(
  "/upload/delete",
  isLoggedIn,
  upload.single("file"),
  async function (req, res, next) {
    if (!req.file) {
      return res.status(404).send("no files were given");
    }
    const user = await userModel.findOne({
      username: req.session.passport.user,
    });
    const postdata = await postModel.create({
      image: req.file.filename,
      postText: req.body.filecaption,
      user: user._id,
    });
    user.posts.push(postdata._id); //sending the post id to the user that they created
    await user.save();
    res.redirect("/profile");
  }
);

// -----------------------USER AUTHENTICATION---------------------
router.get("/profile", isLoggedIn, async function (req, res, next) {
  const userdetails = await userModel
    .findOne({
      username: req.session.passport.user,
    })
    .populate("posts");

  console.log(userdetails);
  res.render("profile", { userdetails });
});
router.get("/feed", function (req, res, next) {
  res.render("feed");
});

router.post("/register", function (req, res, next) {
  const { username, email, fullName } = req.body;
  const userData = new userModel({
    username,
    email,
    fullName,
  });

  userModel.register(userData, req.body.password).then(function () {
    passport.authenticate("local")(req, res, function () {
      res.redirect("/profile");
    });
  });
});

router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/profile",
    failureRedirect: "/login",
    failureFlash: true,
  }),
  function (req, res) {
    // This function is intentionally left empty
  }
);

router.get("/logout", function (req, res, next) {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
});

// router.post("/login", function (req, res, next) {
//   console.log("Login request received", req.body);
//   next();
// });

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next(); //call-back fucntion from the express
  }
  res.redirect("/login");
}

module.exports = router;
