import appError from "../utils/appError.js";
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new appError('Forbidden', 403));
  }
  next();
};

export default authorize;