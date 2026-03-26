import appError from "../utils/appError.js";

const notFound = (req, res, next) => {
  next(new appError(`Route ${req.originalUrl} not found`, 404));
};

export default notFound;