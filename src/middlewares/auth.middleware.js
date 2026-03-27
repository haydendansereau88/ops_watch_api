import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import appError from '../utils/appError.js';

const authMiddleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) throw new appError('No token provided', 401);

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) throw new appError('Unauthorized', 401);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export default authMiddleware;