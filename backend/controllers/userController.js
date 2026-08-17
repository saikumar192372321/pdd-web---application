import bcrypt from 'bcrypt';
import pool from '../config/db.js';

// @desc    Get logged-in user profile
// @route   GET /api/users/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) return res.status(404).json({ status: 'error', message: 'User not found' });
    res.json({ status: 'success', data: users[0] });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update logged-in user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res) => {
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ status: 'error', message: 'Name and phone are required' });
  }

  const phoneRegex = /^[6-9]\d{9}$/;
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ status: 'error', message: 'Invalid Indian mobile number' });
  }

  try {
    await pool.query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);
    res.json({ status: 'success', message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Change password
// @route   PUT /api/users/profile/password
// @access  Private
export const changePassword = async (req, res) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ status: 'error', message: 'Both current and new password are required' });
  }

  if (new_password.length < 8) {
    return res.status(400).json({ status: 'error', message: 'New password must be at least 8 characters' });
  }

  try {
    const [users] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(current_password, users[0].password_hash);

    if (!isMatch) {
      return res.status(401).json({ status: 'error', message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({ status: 'success', message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get all users (Admin)
// @route   GET /api/users/admin
// @access  Private/Admin
export const getAdminUsers = async (req, res) => {
  try {
    const { keyword, status, page = 1, limit = 20 } = req.query;

    let query = `SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at,
                        COUNT(o.id) as total_orders
                 FROM users u
                 LEFT JOIN orders o ON u.id = o.user_id
                 WHERE u.role = 'user'`;
    const params = [];

    if (keyword) {
      query += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    if (status) {
      query += ' AND u.status = ?';
      params.push(status);
    }

    query += ' GROUP BY u.id ORDER BY u.created_at DESC';

    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [users] = await pool.query(query, params);
    res.json({ status: 'success', data: users });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get single user (Admin)
// @route   GET /api/users/admin/:id
// @access  Private/Admin
export const getAdminUserById = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?',
      [req.params.id]
    );

    if (users.length === 0) return res.status(404).json({ status: 'error', message: 'User not found' });

    const user = users[0];

    const [orders] = await pool.query(
      'SELECT id, order_number, total, order_status, payment_status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
      [req.params.id]
    );

    res.json({ status: 'success', data: { ...user, recent_orders: orders } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Toggle user status (Admin)
// @route   PUT /api/users/admin/:id/status
// @access  Private/Admin
export const toggleUserStatus = async (req, res) => {
  const { status } = req.body;

  if (!['active', 'inactive'].includes(status)) {
    return res.status(400).json({ status: 'error', message: 'Status must be active or inactive' });
  }

  try {
    const [result] = await pool.query('UPDATE users SET status = ? WHERE id = ? AND role = "user"', [status, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.json({ status: 'success', message: `User ${status === 'active' ? 'activated' : 'deactivated'} successfully` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
