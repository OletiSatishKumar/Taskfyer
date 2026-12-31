// error handler middleware, registered after every route
const errorHandler = (err, req, res, next) => {
  // check if response headers have already been sent to the client
  if (res.headersSent) {
    // if true, pass the error to the next error-handling middleware
    return next(err);
  }

  let status = err.status || err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message;

  if (err.name === "ValidationError" || err.name === "CastError") {
    status = 400;
    message = "Some of the values sent are not valid";
  } else if (err.type === "entity.too.large") {
    message = "That is too large to upload";
  } else if (err.type === "entity.parse.failed") {
    message = "The request could not be read";
  } else if (status >= 500) {
    message = "Something went wrong";
  }

  // details stay in the server log
  if (status >= 500 || process.env.NODE_ENV !== "production") console.log(err);

  res.status(status).json({ message });
};

export default errorHandler;
