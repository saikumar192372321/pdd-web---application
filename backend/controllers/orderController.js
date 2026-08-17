import pool from '../config/db.js';

// Helper to generate order number
const generateOrderNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${timestamp}${random}`;
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  const {
    address_id,
    payment_method,
    coupon_id
  } = req.body;

  if (!address_id || !payment_method) {
    return res.status(400).json({ status: 'error', message: 'Address and payment method are required' });
  }

  // Get DB connection for transaction
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Get user cart and items
    const [carts] = await connection.query('SELECT id FROM cart WHERE user_id = ?', [req.user.id]);
    if (carts.length === 0) {
      throw new Error('Cart is empty');
    }
    const cartId = carts[0].id;

    const [cartItems] = await connection.query(
      `SELECT ci.*, p.name, p.stock, p.price, p.discount_price 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    if (cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    // 2. Validate stock and calculate subtotal
    let subtotal = 0;
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        throw new Error(`Not enough stock for product: ${item.name}`);
      }
      const activePrice = item.discount_price || item.price;
      subtotal += activePrice * item.quantity;
    }

    // 3. Apply coupon if any
    let discount = 0;
    if (coupon_id) {
      const [coupons] = await connection.query(
        'SELECT * FROM coupons WHERE id = ? AND status = "active" AND expiry_date > NOW()',
        [coupon_id]
      );
      
      if (coupons.length > 0) {
        const coupon = coupons[0];
        if (subtotal >= coupon.minimum_order) {
          if (coupon.discount_type === 'percentage') {
            discount = subtotal * (coupon.discount_value / 100);
          } else {
            discount = coupon.discount_value;
          }
          // Update coupon usage
          await connection.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [coupon_id]);
        }
      }
    }

    // 4. Calculate total
    const tax = Number((subtotal * 0.05).toFixed(2)); // 5% flat tax example
    const delivery_charge = subtotal > 1000 ? 0 : 50.00; // Free delivery over 1000
    const total = subtotal - discount + tax + delivery_charge;

    // 5. Create order
    const orderNumber = generateOrderNumber();
    const [orderResult] = await connection.query(
      `INSERT INTO orders 
      (user_id, order_number, subtotal, discount, coupon_id, tax, delivery_charge, total, payment_method, address_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, orderNumber, subtotal, discount, coupon_id || null, tax, delivery_charge, total, payment_method, address_id]
    );
    const orderId = orderResult.insertId;

    // 6. Create order items & reduce stock
    for (const item of cartItems) {
      const activePrice = item.discount_price || item.price;
      const itemTotal = activePrice * item.quantity;
      
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.name, item.quantity, activePrice, itemTotal]
      );

      // Reduce stock
      await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    // 7. Clear cart
    await connection.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);

    // Commit transaction
    await connection.commit();

    res.status(201).json({
      status: 'success',
      data: { orderId, orderNumber, total },
      message: 'Order placed successfully'
    });
  } catch (error) {
    await connection.rollback();
    res.status(400).json({ status: 'error', message: error.message || 'Error processing order' });
  } finally {
    connection.release();
  }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
export const getUserOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT id, order_number, total, payment_status, order_status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json({ status: 'success', data: orders });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get order details
// @route   GET /api/orders/:id
// @access  Private
export const getOrderDetails = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, a.name as shipping_name, a.phone as shipping_phone, a.address_line, a.city, a.state, a.pincode 
       FROM orders o 
       JOIN addresses a ON o.address_id = a.id 
       WHERE o.id = ?`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    const order = orders[0];

    // Ensure order belongs to user or user is admin
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    const [items] = await pool.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [order.id]
    );

    res.json({
      status: 'success',
      data: {
        ...order,
        items
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin
// @access  Private/Admin
export const getAdminOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.id, o.order_number, o.total, o.payment_status, o.order_status, o.created_at, u.name as customer_name 
       FROM orders o 
       JOIN users u ON o.user_id = u.id 
       ORDER BY o.created_at DESC`
    );

    res.json({ status: 'success', data: orders });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  const { order_status, payment_status } = req.body;

  try {
    let updateFields = [];
    let queryParams = [];

    if (order_status) {
      updateFields.push('order_status = ?');
      queryParams.push(order_status);
    }
    
    if (payment_status) {
      updateFields.push('payment_status = ?');
      queryParams.push(payment_status);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ status: 'error', message: 'No fields to update' });
    }

    queryParams.push(req.params.id);

    const [result] = await pool.query(
      `UPDATE orders SET ${updateFields.join(', ')} WHERE id = ?`,
      queryParams
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    res.json({ status: 'success', message: 'Order updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [orders] = await connection.query('SELECT user_id, order_status FROM orders WHERE id = ?', [req.params.id]);
    
    if (orders.length === 0) {
      throw new Error('Order not found');
    }

    const order = orders[0];

    // Check authorization
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      throw new Error('Not authorized');
    }

    // Only pending or confirmed orders can be cancelled by user
    if (req.user.role !== 'admin' && !['pending', 'confirmed'].includes(order.order_status)) {
      throw new Error('Order cannot be cancelled at this stage');
    }

    if (order.order_status === 'cancelled') {
      throw new Error('Order is already cancelled');
    }

    // Update order status
    await connection.query('UPDATE orders SET order_status = "cancelled" WHERE id = ?', [req.params.id]);

    // Restore stock
    const [items] = await connection.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [req.params.id]);
    
    for (const item of items) {
      await connection.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await connection.commit();
    res.json({ status: 'success', message: 'Order cancelled successfully' });
  } catch (error) {
    await connection.rollback();
    res.status(400).json({ status: 'error', message: error.message || 'Error cancelling order' });
  } finally {
    connection.release();
  }
};
