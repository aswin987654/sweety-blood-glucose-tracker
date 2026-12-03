const ApiError = require('../utils/ApiError');

function notFound(req, res) {
  res.status(404).json({
    error: { message: 'Route not found.' },
  });
}

function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: {
        message: err.message,
        field: err.field,
      },
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { message: 'Invalid JSON body.' },
    });
  }

  console.error(err);

  return res.status(500).json({
    error: { message: 'Internal server error.' },
  });
}

module.exports = { notFound, errorHandler };