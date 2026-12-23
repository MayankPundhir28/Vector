const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const status = err.statusCode || err.status || 500;
  // Don't send database or internal error details to the client.
  res.status(status).json({
    message: status < 500 ? err.message : "Internal Server Error",
  });
};

export default errorHandler;
