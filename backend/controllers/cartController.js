import pool from '../config/db.js';

// Helper function to get or create cart
const getOrCreateCart = async (userId) => {
  const [carts] = await pool.query('SELECT * FROM cart WHERE user_id = ?', [userId]);
  
  if (carts.length > 0) {
    return carts[0].id;
  }

  const [result] = await pool.query('INSERT INTO cart (user_id) VALUES (?)', [userId]);
  return result.insertId;
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);

    const [items] = await pool.query(
      `SELECT ci.*, p.name, p.price as product_price, p.discount_price, p.image, p.stock 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    // Calculate totals
    let subtotal = 0;
    const cartItems = items.map(item => {
      const activePrice = item.discount_price || item.product_price;
      subtotal += activePrice * item.quantity;
      return {
        ...item,
        active_price: activePrice,
        total_price: activePrice * item.quantity
      };
    });

    res.json({
      status: 'success',
      data: {
        cart_id: cartId,
        items: cartItems,
        subtotal
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
export const addToCart = async (req, res) => {
  const { product_id, quantity } = req.body;

  if (!product_id || !quantity) {
    return res.status(400).json({ status: 'error', message: 'Product ID and quantity are required' });
  }

  try {
    // Check product stock and price
    const [products] = await pool.query('SELECT price, discount_price, stock FROM products WHERE id = ?', [product_id]);
    
    if (products.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    const product = products[0];
    if (product.stock < quantity) {
      return res.status(400).json({ status: 'error', message: 'Not enough stock available' });
    }

    const activePrice = product.discount_price || product.price;
    const cartId = await getOrCreateCart(req.user.id);

    // Check if item already in cart
    const [existingItems] = await pool.query(
      'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cartId, product_id]
    );

    if (existingItems.length > 0) {
      // Update quantity
      const newQuantity = existingItems[0].quantity + quantity;
      
      if (product.stock < newQuantity) {
        return res.status(400).json({ status: 'error', message: 'Not enough stock available for total quantity' });
      }

      await pool.query(
        'UPDATE cart_items SET quantity = ?, price = ? WHERE id = ?',
        [newQuantity, activePrice, existingItems[0].id]
      );
    } else {
      // Insert new item
      await pool.query(
        'INSERT INTO cart_items (cart_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [cartId, product_id, quantity, activePrice]
      );
    }

    res.status(201).json({ status: 'success', message: 'Item added to cart' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:id
// @access  Private
export const updateCartItem = async (req, res) => {
  const { quantity } = req.body;
  const itemId = req.params.id;

  if (quantity < 1) {
    return res.status(400).json({ status: 'error', message: 'Quantity must be at least 1' });
  }

  try {
    // Get item and product stock
    const [items] = await pool.query(
      `SELECT ci.*, p.stock, p.price, p.discount_price 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       JOIN cart c ON ci.cart_id = c.id
       WHERE ci.id = ? AND c.user_id = ?`,
      [itemId, req.user.id]
    );

    if (items.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Cart item not found' });
    }

    const item = items[0];

    if (item.stock < quantity) {
      return res.status(400).json({ status: 'error', message: 'Not enough stock available' });
    }

    const activePrice = item.discount_price || item.price;

    await pool.query(
      'UPDATE cart_items SET quantity = ?, price = ? WHERE id = ?',
      [quantity, activePrice, itemId]
    );

    res.json({ status: 'success', message: 'Cart updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:id
// @access  Private
export const removeFromCart = async (req, res) => {
  try {
    // Ensure the item belongs to the user's cart
    const [items] = await pool.query(
      `SELECT ci.id 
       FROM cart_items ci 
       JOIN cart c ON ci.cart_id = c.id
       WHERE ci.id = ? AND c.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (items.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Cart item not found' });
    }

    await pool.query('DELETE FROM cart_items WHERE id = ?', [req.params.id]);

    res.json({ status: 'success', message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);
    await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
    res.json({ status: 'success', message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
