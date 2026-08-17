import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token
      const [rows] = await pool.query(
        'SELECT id, name, email, phone, role, status FROM users WHERE id = ? AND status = "active"',
        [decoded.id]
      );

      if (rows.length === 0) {
        return res.status(401).json({ status: 'error', message: 'Not authorized, user not found or inactive' });
      }

      req.user = rows[0];
      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ status: 'error', message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ status: 'error', message: 'Not authorized, no token' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ status: 'error', message: 'Not authorized as an admin' });
  }
};
