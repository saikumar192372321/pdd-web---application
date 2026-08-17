import pool from '../config/db.js';

// @desc    Get all addresses for logged-in user
// @route   GET /api/addresses
// @access  Private
export const getAddresses = async (req, res) => {
  try {
    const [addresses] = await pool.query(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
      [req.user.id]
    );
    res.json({ status: 'success', data: addresses });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Add a new address
// @route   POST /api/addresses
// @access  Private
export const addAddress = async (req, res) => {
  const { name, phone, address_line, city, state, pincode, is_default } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // If this is the default, unset all others
    if (is_default) {
      await connection.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [req.user.id]);
    }

    // Check if user has any addresses — first one is default automatically
    const [existingAddresses] = await connection.query('SELECT id FROM addresses WHERE user_id = ?', [req.user.id]);
    const shouldBeDefault = existingAddresses.length === 0 ? true : (is_default || false);

    const [result] = await connection.query(
      'INSERT INTO addresses (user_id, name, phone, address_line, city, state, pincode, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, name, phone, address_line, city, state, pincode, shouldBeDefault]
    );

    await connection.commit();
    res.status(201).json({ status: 'success', message: 'Address added', data: { id: result.insertId } });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  } finally {
    connection.release();
  }
};

// @desc    Update an address
// @route   PUT /api/addresses/:id
// @access  Private
export const updateAddress = async (req, res) => {
  const { name, phone, address_line, city, state, pincode, is_default } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Verify ownership
    const [addresses] = await connection.query('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (addresses.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Address not found' });
    }

    if (is_default) {
      await connection.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [req.user.id]);
    }

    await connection.query(
      'UPDATE addresses SET name=?, phone=?, address_line=?, city=?, state=?, pincode=?, is_default=? WHERE id=?',
      [name, phone, address_line, city, state, pincode, is_default || false, req.params.id]
    );

    await connection.commit();
    res.json({ status: 'success', message: 'Address updated' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ status: 'error', message: 'Server error' });
  } finally {
    connection.release();
  }
};

// @desc    Delete an address
// @route   DELETE /api/addresses/:id
// @access  Private
export const deleteAddress = async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Address not found' });
    }

    res.json({ status: 'success', message: 'Address deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Set address as default
// @route   PUT /api/addresses/:id/default
// @access  Private
export const setDefaultAddress = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [addresses] = await connection.query('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (addresses.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Address not found' });
    }

    await connection.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [req.user.id]);
    await connection.query('UPDATE addresses SET is_default = TRUE WHERE id = ?', [req.params.id]);

    await connection.commit();
    res.json({ status: 'success', message: 'Default address updated' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ status: 'error', message: 'Server error' });
  } finally {
    connection.release();
  }
};
