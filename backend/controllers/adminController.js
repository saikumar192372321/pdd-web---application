import pool from '../config/db.js';

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  try {
    // Total revenue (completed payments)
    const [[{ totalRevenue }]] = await pool.query(
      'SELECT COALESCE(SUM(total), 0) as totalRevenue FROM orders WHERE payment_status = "completed"'
    );

    // Total orders
    const [[{ totalOrders }]] = await pool.query('SELECT COUNT(*) as totalOrders FROM orders');

    // Total users
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users WHERE role = "user"');

    // Total products
    const [[{ totalProducts }]] = await pool.query('SELECT COUNT(*) as totalProducts FROM products');

    // Low stock products (stock <= minimum_stock)
    const [[{ lowStockProducts }]] = await pool.query(
      'SELECT COUNT(*) as lowStockProducts FROM products WHERE stock <= minimum_stock AND status = "active"'
    );

    // Pending orders
    const [[{ pendingOrders }]] = await pool.query(
      'SELECT COUNT(*) as pendingOrders FROM orders WHERE order_status = "pending"'
    );

    // Completed orders
    const [[{ completedOrders }]] = await pool.query(
      'SELECT COUNT(*) as completedOrders FROM orders WHERE order_status = "delivered"'
    );

    // Cancelled orders
    const [[{ cancelledOrders }]] = await pool.query(
      'SELECT COUNT(*) as cancelledOrders FROM orders WHERE order_status = "cancelled"'
    );

    // Monthly revenue (last 6 months)
    const [monthlyRevenue] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        SUM(total) as revenue,
        COUNT(*) as orders
      FROM orders
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        AND payment_status = 'completed'
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month ASC
    `);

    // Top selling products
    const [topProducts] = await pool.query(`
      SELECT p.name, p.image, SUM(oi.quantity) as total_sold, SUM(oi.total_price) as revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      GROUP BY oi.product_id, p.name, p.image
      ORDER BY total_sold DESC
      LIMIT 5
    `);

    // Recent orders
    const [recentOrders] = await pool.query(`
      SELECT o.id, o.order_number, o.total, o.order_status, o.payment_status, o.created_at, u.name as customer_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 10
    `);

    // Category performance
    const [categoryPerformance] = await pool.query(`
      SELECT c.name, COUNT(oi.id) as total_items_sold, SUM(oi.total_price) as revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      GROUP BY c.id, c.name
      ORDER BY revenue DESC
    `);

    // Low stock products list
    const [lowStockList] = await pool.query(`
      SELECT id, name, sku, stock, minimum_stock, image
      FROM products
      WHERE stock <= minimum_stock AND status = 'active'
      ORDER BY stock ASC
      LIMIT 10
    `);

    res.json({
      status: 'success',
      data: {
        stats: {
          totalRevenue: parseFloat(totalRevenue),
          totalOrders,
          totalUsers,
          totalProducts,
          lowStockProducts,
          pendingOrders,
          completedOrders,
          cancelledOrders,
        },
        monthlyRevenue,
        topProducts,
        recentOrders,
        categoryPerformance,
        lowStockList,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get sales report
// @route   GET /api/admin/reports/sales
// @access  Private/Admin
export const getSalesReport = async (req, res) => {
  try {
    const { period = 'monthly', year = new Date().getFullYear() } = req.query;

    let groupBy, dateFormat;
    if (period === 'daily') {
      groupBy = 'DATE(created_at)';
      dateFormat = '%Y-%m-%d';
    } else if (period === 'weekly') {
      groupBy = 'YEARWEEK(created_at)';
      dateFormat = '%Y-%u';
    } else {
      groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
      dateFormat = '%Y-%m';
    }

    const [salesData] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '${dateFormat}') as period,
        COUNT(*) as total_orders,
        SUM(total) as total_revenue,
        SUM(discount) as total_discounts,
        AVG(total) as avg_order_value
      FROM orders
      WHERE YEAR(created_at) = ?
      GROUP BY ${groupBy}
      ORDER BY period ASC
    `, [year]);

    res.json({ status: 'success', data: salesData });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get inventory report
// @route   GET /api/admin/reports/inventory
// @access  Private/Admin
export const getInventoryReport = async (req, res) => {
  try {
    const [inventory] = await pool.query(`
      SELECT p.id, p.name, p.sku, p.brand, p.stock, p.minimum_stock, p.price, p.status,
             c.name as category_name,
             CASE 
               WHEN p.stock = 0 THEN 'out_of_stock'
               WHEN p.stock <= p.minimum_stock THEN 'low_stock'
               ELSE 'in_stock'
             END as stock_status,
             p.updated_at as last_updated
      FROM products p
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.stock ASC
    `);

    const summary = {
      total: inventory.length,
      in_stock: inventory.filter((p) => p.stock_status === 'in_stock').length,
      low_stock: inventory.filter((p) => p.stock_status === 'low_stock').length,
      out_of_stock: inventory.filter((p) => p.stock_status === 'out_of_stock').length,
    };

    res.json({ status: 'success', data: inventory, summary });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get top products report
// @route   GET /api/admin/reports/top-products
// @access  Private/Admin
export const getTopProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const [topProducts] = await pool.query(`
      SELECT 
        p.id, p.name, p.sku, p.image, p.price, p.discount_price,
        c.name as category_name,
        SUM(oi.quantity) as total_sold,
        SUM(oi.total_price) as total_revenue,
        COUNT(DISTINCT oi.order_id) as order_count
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      GROUP BY p.id, p.name, p.sku, p.image, p.price, p.discount_price, c.name
      ORDER BY total_sold DESC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json({ status: 'success', data: topProducts });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
