import pool from '../config/db.js';

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:id
// @access  Public
export const getProductReviews = async (req, res) => {
  try {
    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.review, r.status, r.created_at,
              u.name as reviewer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.status = 'approved'
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    // Calculate average rating
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    res.json({
      status: 'success',
      data: reviews,
      meta: { total: reviews.length, avgRating: parseFloat(avgRating) },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
  const { product_id, rating, review } = req.body;

  try {
    // Check if user has purchased the product
    const [purchases] = await pool.query(
      `SELECT oi.id FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status = 'delivered'
       LIMIT 1`,
      [req.user.id, product_id]
    );

    // Allow review but mark as non-verified if not purchased
    const isVerified = purchases.length > 0;

    // Check duplicate review
    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE user_id = ? AND product_id = ?',
      [req.user.id, product_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ status: 'error', message: 'You have already reviewed this product' });
    }

    const [result] = await pool.query(
      'INSERT INTO reviews (user_id, product_id, rating, review, status) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, product_id, rating, review || null, 'pending']
    );

    res.status(201).json({
      status: 'success',
      message: 'Review submitted and pending approval',
      data: { id: result.insertId, verified_purchase: isVerified },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private
export const updateReview = async (req, res) => {
  const { rating, review } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT id, user_id FROM reviews WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Review not found' });
    }

    if (existing[0].user_id !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    await pool.query(
      'UPDATE reviews SET rating = ?, review = ?, status = "pending" WHERE id = ?',
      [rating, review, req.params.id]
    );

    res.json({ status: 'success', message: 'Review updated and pending re-approval' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Delete a review (by owner or admin)
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT id, user_id FROM reviews WHERE id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Review not found' });
    }

    if (existing[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    await pool.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ status: 'success', message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews/admin
// @access  Private/Admin
export const getAdminReviews = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = `SELECT r.*, u.name as reviewer_name, p.name as product_name
                 FROM reviews r
                 JOIN users u ON r.user_id = u.id
                 JOIN products p ON r.product_id = p.id`;
    const params = [];

    if (status) {
      query += ' WHERE r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [reviews] = await pool.query(query, params);
    res.json({ status: 'success', data: reviews });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Moderate a review (approve/reject)
// @route   PUT /api/reviews/:id/moderate
// @access  Private/Admin
export const moderateReview = async (req, res) => {
  const { status } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ status: 'error', message: 'Status must be approved or rejected' });
  }

  try {
    const [result] = await pool.query('UPDATE reviews SET status = ? WHERE id = ?', [status, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Review not found' });
    }

    res.json({ status: 'success', message: `Review ${status}` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
