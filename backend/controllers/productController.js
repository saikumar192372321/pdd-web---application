import pool from '../config/db.js';

// @desc    Get all products (with filtering, sorting, and pagination)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { 
      category, 
      keyword, 
      minPrice, 
      maxPrice, 
      sort,
      page = 1,
      limit = 12
    } = req.query;

    let query = 'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.status = "active"';
    const queryParams = [];

    if (category) {
      query += ' AND c.name = ?';
      queryParams.push(category);
    }

    if (keyword) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    if (minPrice) {
      query += ' AND (p.discount_price >= ? OR (p.discount_price IS NULL AND p.price >= ?))';
      queryParams.push(minPrice, minPrice);
    }

    if (maxPrice) {
      query += ' AND (p.discount_price <= ? OR (p.discount_price IS NULL AND p.price <= ?))';
      queryParams.push(maxPrice, maxPrice);
    }

    if (sort) {
      switch (sort) {
        case 'price_asc':
          query += ' ORDER BY COALESCE(p.discount_price, p.price) ASC';
          break;
        case 'price_desc':
          query += ' ORDER BY COALESCE(p.discount_price, p.price) DESC';
          break;
        case 'newest':
          query += ' ORDER BY p.created_at DESC';
          break;
        default:
          query += ' ORDER BY p.created_at DESC';
      }
    } else {
      query += ' ORDER BY p.created_at DESC';
    }

    // Count total for pagination
    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as sub`;
    const [countResult] = await pool.query(countQuery, queryParams);
    const total = countResult[0].total;

    // Pagination
    let parsedPage = parseInt(page) || 1;
    if (parsedPage < 1) parsedPage = 1;
    let parsedLimit = parseInt(limit) || 12;
    if (parsedLimit < 1) parsedLimit = 12;

    const offset = (parsedPage - 1) * parsedLimit;
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(parsedLimit, offset);

    const [products] = await pool.query(query, queryParams);

    res.json({
      status: 'success',
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    res.json({ status: 'success', data: products[0] });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get all products (Admin - includes inactive)
// @route   GET /api/products/admin
// @access  Private/Admin
export const getAdminProducts = async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC'
    );
    res.json({ status: 'success', data: products });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res) => {
  const {
    category_id, name, sku, description, brand, price, discount_price, stock, minimum_stock, unit, image, status
  } = req.body;

  try {
    const [result] = await pool.query(
      `INSERT INTO products 
      (category_id, name, sku, description, brand, price, discount_price, stock, minimum_stock, unit, image, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, sku, description, brand, price, discount_price || null, stock || 0, minimum_stock || 10, unit, image, status || 'active']
    );

    res.status(201).json({ status: 'success', message: 'Product created', productId: result.insertId });
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ status: 'error', message: 'Product SKU already exists' });
    }
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res) => {
  const {
    category_id, name, sku, description, brand, price, discount_price, stock, minimum_stock, unit, image, status
  } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE products SET 
      category_id=?, name=?, sku=?, description=?, brand=?, price=?, discount_price=?, stock=?, minimum_stock=?, unit=?, image=?, status=? 
      WHERE id=?`,
      [category_id, name, sku, description, brand, price, discount_price || null, stock, minimum_stock, unit, image, status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    res.json({ status: 'success', message: 'Product updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    // Check if product is in any orders
    const [orderItems] = await pool.query('SELECT id FROM order_items WHERE product_id = ? LIMIT 1', [req.params.id]);
    
    if (orderItems.length > 0) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Cannot delete product because it has been ordered. Deactivate it instead.' 
      });
    }

    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    res.json({ status: 'success', message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
