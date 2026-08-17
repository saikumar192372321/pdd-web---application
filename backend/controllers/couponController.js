import pool from '../config/db.js';

// @desc    Validate and apply a coupon
// @route   POST /api/coupons/validate
// @access  Private
export const validateCoupon = async (req, res) => {
  const { code, subtotal } = req.body;

  if (!code || !subtotal) {
    return res.status(400).json({ status: 'error', message: 'Coupon code and subtotal are required' });
  }

  try {
    const [coupons] = await pool.query(
      'SELECT * FROM coupons WHERE code = ? AND status = "active" AND expiry_date > NOW()',
      [code.toUpperCase()]
    );

    if (coupons.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Invalid or expired coupon code' });
    }

    const coupon = coupons[0];

    // Check usage limit
    if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
      return res.status(400).json({ status: 'error', message: 'Coupon usage limit has been reached' });
    }

    // Check minimum order
    if (parseFloat(subtotal) < parseFloat(coupon.minimum_order)) {
      return res.status(400).json({
        status: 'error',
        message: `Minimum order amount of ₹${coupon.minimum_order} required for this coupon`,
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (parseFloat(subtotal) * coupon.discount_value) / 100;
    } else {
      discount = coupon.discount_value;
    }

    discount = Math.min(discount, parseFloat(subtotal)); // Cannot exceed subtotal

    res.json({
      status: 'success',
      data: {
        coupon_id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        discount_amount: parseFloat(discount.toFixed(2)),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get all coupons (Admin)
// @route   GET /api/coupons/admin
// @access  Private/Admin
export const getAdminCoupons = async (req, res) => {
  try {
    const [coupons] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json({ status: 'success', data: coupons });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Create a coupon
// @route   POST /api/coupons
// @access  Private/Admin
export const createCoupon = async (req, res) => {
  const { code, discount_type, discount_value, minimum_order, usage_limit, expiry_date, status } = req.body;

  if (discount_type === 'percentage' && (discount_value <= 0 || discount_value > 100)) {
    return res.status(400).json({ status: 'error', message: 'Percentage discount must be between 1 and 100' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO coupons (code, discount_type, discount_value, minimum_order, usage_limit, expiry_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [code.toUpperCase(), discount_type, discount_value, minimum_order || 0, usage_limit || null, expiry_date, status || 'active']
    );

    res.status(201).json({ status: 'success', message: 'Coupon created', data: { id: result.insertId } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ status: 'error', message: 'Coupon code already exists' });
    }
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update a coupon
// @route   PUT /api/coupons/:id
// @access  Private/Admin
export const updateCoupon = async (req, res) => {
  const { code, discount_type, discount_value, minimum_order, usage_limit, expiry_date, status } = req.body;

  try {
    const [result] = await pool.query(
      'UPDATE coupons SET code=?, discount_type=?, discount_value=?, minimum_order=?, usage_limit=?, expiry_date=?, status=? WHERE id=?',
      [code.toUpperCase(), discount_type, discount_value, minimum_order || 0, usage_limit || null, expiry_date, status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Coupon not found' });
    }

    res.json({ status: 'success', message: 'Coupon updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Delete a coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
export const deleteCoupon = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM coupons WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Coupon not found' });
    }

    res.json({ status: 'success', message: 'Coupon deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
