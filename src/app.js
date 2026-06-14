const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const cookieParser = require("cookie-parser");
const multer = require("multer");
const cors = require("cors");
const helmet = require("helmet");

const authRouter = require("./routes/auth.routes");
const PostRouter = require("./routes/post.routes");
const getPostsRouter = require("./routes/getPosts.routes");
const interactionRouter = require("./routes/interaction.routes");
const adminRouter = require("./routes/admin.routes");
const userRouter = require("./routes/user.routes");
const errorHandler = require("./middleware/errorHandler");

const { globalLimiter } = require("./middleware/rateLimit.middleware");

const app = express();

app.set("trust proxy", 1);

// CORS Configuration
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
  process.env.FRONTEND_URL_2,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {

    if (!origin) return callback(null, true);

    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith(".vercel.app")
    ) {
      return callback(null, true);
    }

    console.log("Blocked by CORS:", origin);
    callback(new Error(`CORS not allowed: ${origin}`));
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
}));


// Security Headers
app.use(helmet());

app.use(express.json());
app.use(cookieParser());
app.use(globalLimiter); // Apply global rate limiting to *all* requests

app.use("/api/auth", authRouter);
app.use("/api/create", PostRouter);
app.use("/api/get", getPostsRouter);
app.use("/api/interaction", interactionRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/health", (req,res)=>{
  res.status(200).send("ok");
});
app.get("/", (req, res) => {
  res.send({
    status: "Server running",
    message: "Modern Blog Page Backend API",
    version: "1.0.0",
    frontend: {
      productions: "https://modern-blogs.vercel.app",
    },
    features: [
      "User Authentication (Register, Login, Logout, Refresh Tokens)",
      "JWT with Access & Refresh Tokens (15m & 7d expiry)",
      "Auto-logout on token expiry",
      "Role-based Access Control (User, Admin, Owner)",
      "Blog Post Creation with Image Upload",
      "Post Interactions (Like, Comment, Toggle)",
      "Admin Dashboard for managing users and content",
      "Rate Limiting for security",
      "CORS enabled for multiple frontends",
      "MongoDB integration",
      "ImageKit for image management",
      "Helmet for security headers"
    ],
    endpoints: {
      auth: "/api/auth",
      posts: "/api/create",
      getPosts: "/api/get",
      interactions: "/api/interaction",
      admin: "/api/admin",
      user: "/api/user",
      health: "/api/health"
    }
  });
});

// Global Error Handler should be the last middleware
app.use(errorHandler);

module.exports = app;
