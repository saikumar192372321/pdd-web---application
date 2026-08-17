import pool from '../config/db.js';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories WHERE status = "active"');
    res.json({ status: 'success', data: categories });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get all categories (Admin)
// @route   GET /api/categories/admin
// @access  Private/Admin
export const getAdminCategories = async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories ORDER BY created_at DESC');
    res.json({ status: 'success', data: categories });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get category by ID
// @route   GET /api/categories/:id
// @access  Public
export const getCategoryById = async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    if (categories.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Category not found' });
    }
    res.json({ status: 'success', data: categories[0] });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = async (req, res) => {
  const { name, description, image_url, status } = req.body;

  if (!name) {
    return res.status(400).json({ status: 'error', message: 'Category name is required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO categories (name, description, image_url, status) VALUES (?, ?, ?, ?)',
      [name, description, image_url, status || 'active']
    );

    res.status(201).json({
      status: 'success',
      data: {
        id: result.insertId,
        name,
        description,
        image_url,
        status: status || 'active'
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ status: 'error', message: 'Category already exists' });
    }
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = async (req, res) => {
  const { name, description, image_url, status } = req.body;

  try {
    const [result] = await pool.query(
      'UPDATE categories SET name = ?, description = ?, image_url = ?, status = ? WHERE id = ?',
      [name, description, image_url, status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Category not found' });
    }

    res.json({ status: 'success', message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = async (req, res) => {
  try {
    // Check if products exist for this category
    const [products] = await pool.query('SELECT id FROM products WHERE category_id = ? LIMIT 1', [req.params.id]);
    
    if (products.length > 0) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Cannot delete category because it contains active products. Deactivate it instead.' 
      });
    }

    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Category not found' });
    }

    res.json({ status: 'success', message: 'Category removed' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
