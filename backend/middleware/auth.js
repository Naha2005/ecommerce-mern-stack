import jwt from 'jsonwebtoken';
// NEW CODE START
import { dbManager } from '../models/dbManager.js';
// NEW CODE END

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey12345!');

      // Get user from database (excluding password field)
      // NEW CODE START
      req.user = await dbManager.findUserById(decoded.id);
      if (req.user && req.user.password) {
        delete req.user.password;
      }
      // NEW CODE END

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

// NEW CODE START
export const customer = (req, res, next) => {
  if (req.user && !req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as a customer' });
  }
};
// NEW CODE END
