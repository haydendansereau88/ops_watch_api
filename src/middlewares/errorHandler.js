const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid ID format';
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        statusCode = 409;
        message = `${Object.keys(err.keyValue)[0]} already exists`;
    }

    if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    }
        
    if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    }

    // Zod validation error
    if (err.name === 'ZodError') {
        statusCode = 422;
        const issues = err.errors || err.issues;
        message = issues?.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

export default errorHandler;