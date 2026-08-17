-- database/seed.sql

USE vsn_traders;

-- 1. Insert Categories
INSERT INTO categories (name, description, image_url, status) VALUES
('Rice', 'Premium quality rice varieties', '/images/categories/rice.jpg', 'active'),
('Pulses', 'Healthy and nutritious pulses', '/images/categories/pulses.jpg', 'active'),
('Spices', 'Authentic Indian spices', '/images/categories/spices.jpg', 'active'),
('Flour', 'Wheat, Besan, and other flours', '/images/categories/flour.jpg', 'active'),
('Oil', 'Cooking oils and ghee', '/images/categories/oil.jpg', 'active'),
('Beverages', 'Tea, Coffee, and cold drinks', '/images/categories/beverages.jpg', 'active'),
('Snacks', 'Ready to eat snacks', '/images/categories/snacks.jpg', 'active'),
('Household', 'Cleaning and household items', '/images/categories/household.jpg', 'active'),
('Personal Care', 'Soaps, shampoos, and more', '/images/categories/personal_care.jpg', 'active');

-- 2. Insert Users
-- Admin User: admin@vsntraders.com / password123
-- User: user@example.com / password123
-- (Hashes below are bcrypt hashes for 'password123')
INSERT INTO users (name, email, phone, password_hash, role, status) VALUES
('Admin VSN', 'admin@vsntraders.com', '9876543210', '$2b$10$wT.f/U9Z3g9D00QnN6P9.OC08J2jE7z2.Z7e05L7zE4N0l/R5B27i', 'admin', 'active'),
('Test User', 'user@example.com', '9876543211', '$2b$10$wT.f/U9Z3g9D00QnN6P9.OC08J2jE7z2.Z7e05L7zE4N0l/R5B27i', 'user', 'active');

-- 3. Insert Products (20 products)
-- We will use the category IDs (1: Rice, 2: Pulses, 3: Spices, 4: Flour, 5: Oil)
INSERT INTO products (category_id, name, sku, description, brand, price, discount_price, stock, minimum_stock, unit, image, status) VALUES
(1, 'Basmati Rice Premium 5kg', 'RICE-BAS-5', 'Long grain premium quality basmati rice. Perfect for biryani and special occasions.', 'Kohinoor', 650.00, 599.00, 50, 10, '5kg', '/images/products/basmati.jpg', 'active'),
(1, 'Sona Masoori Rice 10kg', 'RICE-SON-10', 'Everyday quality sona masoori rice.', 'India Gate', 550.00, 520.00, 100, 20, '10kg', '/images/products/sona-masoori.jpg', 'active'),
(2, 'Toor Dal 1kg', 'PUL-TOO-1', 'Unpolished yellow toor dal.', 'Tata Sampann', 180.00, 160.00, 200, 30, '1kg', '/images/products/toor-dal.jpg', 'active'),
(2, 'Moong Dal 1kg', 'PUL-MOO-1', 'Premium yellow moong dal.', 'Tata Sampann', 140.00, 130.00, 150, 20, '1kg', '/images/products/moong-dal.jpg', 'active'),
(2, 'Chana Dal 1kg', 'PUL-CHA-1', 'High protein chana dal.', 'Generic', 110.00, 95.00, 100, 15, '1kg', '/images/products/chana-dal.jpg', 'active'),
(3, 'Turmeric Powder 500g', 'SPI-TUR-500', 'Pure organic turmeric powder.', 'Everest', 150.00, 135.00, 120, 20, '500g', '/images/products/turmeric.jpg', 'active'),
(3, 'Red Chilli Powder 500g', 'SPI-RCH-500', 'Spicy Guntur red chilli powder.', 'Everest', 200.00, 180.00, 100, 15, '500g', '/images/products/chilli.jpg', 'active'),
(3, 'Garam Masala 200g', 'SPI-GAR-200', 'Authentic blend of spices.', 'MDH', 90.00, 85.00, 80, 10, '200g', '/images/products/garam-masala.jpg', 'active'),
(3, 'Cumin Seeds (Jeera) 250g', 'SPI-JEE-250', 'Aromatic whole cumin seeds.', 'Catch', 110.00, 95.00, 60, 10, '250g', '/images/products/jeera.jpg', 'active'),
(4, 'Whole Wheat Atta 10kg', 'FLO-ATT-10', '100% whole wheat chakki atta.', 'Aashirvaad', 450.00, 420.00, 80, 20, '10kg', '/images/products/atta.jpg', 'active'),
(4, 'Besan 1kg', 'FLO-BES-1', 'Pure gram flour.', 'Fortune', 120.00, 105.00, 100, 15, '1kg', '/images/products/besan.jpg', 'active'),
(4, 'Maida 1kg', 'FLO-MAI-1', 'Refined wheat flour.', 'Generic', 60.00, 50.00, 150, 30, '1kg', '/images/products/maida.jpg', 'active'),
(5, 'Sunflower Oil 1L', 'OIL-SUN-1', 'Refined sunflower cooking oil.', 'Fortune', 160.00, 145.00, 200, 40, '1L', '/images/products/sunflower-oil.jpg', 'active'),
(5, 'Mustard Oil 1L', 'OIL-MUS-1', 'Kachi ghani mustard oil.', 'Patanjali', 180.00, 160.00, 150, 30, '1L', '/images/products/mustard-oil.jpg', 'active'),
(5, 'Pure Cow Ghee 500ml', 'OIL-GHE-500', 'Desi cow ghee.', 'Amul', 320.00, 300.00, 80, 15, '500ml', '/images/products/ghee.jpg', 'active'),
(6, 'Taj Mahal Tea 500g', 'BEV-TEA-500', 'Premium loose leaf tea.', 'Brooke Bond', 350.00, 320.00, 100, 20, '500g', '/images/products/tea.jpg', 'active'),
(6, 'Instant Coffee 100g', 'BEV-COF-100', 'Classic instant coffee powder.', 'Nescafe', 180.00, 160.00, 90, 15, '100g', '/images/products/coffee.jpg', 'active'),
(7, 'Potato Chips Salted 100g', 'SNA-CHI-100', 'Crispy salted potato chips.', 'Lays', 40.00, 35.00, 300, 50, '100g', '/images/products/chips.jpg', 'active'),
(8, 'Dishwash Liquid 500ml', 'HOU-VIM-500', 'Lemon scented dishwash liquid.', 'Vim', 120.00, 110.00, 150, 30, '500ml', '/images/products/dishwash.jpg', 'active'),
(9, 'Bathing Soap 4x100g', 'PER-DOV-4', 'Moisturizing beauty bar.', 'Dove', 240.00, 210.00, 120, 20, '400g', '/images/products/soap.jpg', 'active');

-- 4. Insert Address
INSERT INTO addresses (user_id, name, phone, address_line, city, state, pincode, is_default) VALUES
(2, 'Test User Home', '9876543211', '123 Main Street, Apt 4B', 'Mumbai', 'Maharashtra', '400001', TRUE);

-- 5. Insert Cart
INSERT INTO cart (user_id) VALUES (2);

-- 6. Insert Cart Items
INSERT INTO cart_items (cart_id, product_id, quantity, price) VALUES
(1, 1, 2, 599.00),
(1, 3, 1, 160.00);

-- 7. Insert Coupon
INSERT INTO coupons (code, discount_type, discount_value, minimum_order, usage_limit, used_count, expiry_date, status) VALUES
('WELCOME50', 'fixed', 50.00, 500.00, 100, 5, '2027-12-31 23:59:59', 'active'),
('FESTIVE10', 'percentage', 10.00, 1000.00, 50, 2, '2027-12-31 23:59:59', 'active');

-- 8. Insert Order
INSERT INTO orders (user_id, order_number, subtotal, discount, tax, delivery_charge, total, payment_method, payment_status, order_status, address_id) VALUES
(2, 'ORD-1234567890', 1358.00, 50.00, 65.40, 0.00, 1373.40, 'online', 'completed', 'delivered', 1);

-- 9. Insert Order Items
INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES
(1, 1, 'Basmati Rice Premium 5kg', 2, 599.00, 1198.00),
(1, 3, 'Toor Dal 1kg', 1, 160.00, 160.00);

-- 10. Insert Reviews
INSERT INTO reviews (user_id, product_id, rating, review, status) VALUES
(2, 1, 5, 'Excellent quality rice. Grain is very long after cooking.', 'approved'),
(2, 3, 4, 'Good quality dal, cooks quickly.', 'approved');
