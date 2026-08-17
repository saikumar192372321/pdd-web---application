import pool from '../config/db.js';

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = async (req, res) => {
  try {
    const [items] = await pool.query(
      `SELECT w.id, w.product_id, w.created_at,
              p.name, p.price, p.discount_price, p.image, p.stock, p.status,
              c.name as category_name
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       JOIN categories c ON p.category_id = c.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );

    res.json({ status: 'success', data: items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist
// @access  Private
export const addToWishlist = async (req, res) => {
  const { product_id } = req.body;

  if (!product_id) {
    return res.status(400).json({ status: 'error', message: 'Product ID is required' });
  }

  try {
    // Check product exists
    const [products] = await pool.query('SELECT id FROM products WHERE id = ? AND status = "active"', [product_id]);
    if (products.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    // Check duplicate
    const [existing] = await pool.query(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
      [req.user.id, product_id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ status: 'error', message: 'Product already in wishlist' });
    }

    await pool.query('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [req.user.id, product_id]);

    res.status(201).json({ status: 'success', message: 'Added to wishlist' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
export const removeFromWishlist = async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?',
      [req.user.id, req.params.productId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Item not found in wishlist' });
    }

    res.json({ status: 'success', message: 'Removed from wishlist' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Check if product is in wishlist
// @route   GET /api/wishlist/check/:productId
// @access  Private
export const checkWishlist = async (req, res) => {
  try {
    const [items] = await pool.query(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
      [req.user.id, req.params.productId]
    );
    res.json({ status: 'success', data: { isWishlisted: items.length > 0 } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
