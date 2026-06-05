const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  console.error("Error occurred:", error);

  res.status(statusCode).json({
    message: error.message || "Internal server error",
    details: process.env.NODE_ENV === "production" ? undefined : error.details
  });
};

module.exports = { notFoundHandler, errorHandler };
