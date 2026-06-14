const errorHandler = (err, req, res, next) => {
  console.error(`[Error]: ${err.message}`);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = undefined;

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
    errors = Object.keys(err.errors).map((field) => ({
      field,
      message: err.errors[field].message,
    }));
  }

  // Mongoose Cast Error (Invalid ObjectId)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.kind}: ${err.value}`;
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  // JWT Errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
  }

  // Multer Upload Errors
  if (err.name === "MulterError") {
    statusCode = 400;
    if (err.code === "FILE_TOO_LARGE") {
      message = "File size exceeds limit";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Too many files";
    } else {
      message = `Upload error: ${err.message}`;
    }
  }

  // CORS Error
  if (err.message && err.message.includes("CORS")) {
    statusCode = 403;
    message = err.message;
  }

  // Rate Limit Error
  if (err.status === 429) {
    statusCode = 429;
    message = "Too many requests, please try again later";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
