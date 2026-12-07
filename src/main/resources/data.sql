-- 1. Retail Shops
INSERT IGNORE INTO retail_shops (id, shop_name, location, contact) VALUES
(1, 'DMart', 'Main Road Hypermarket', '9800001111'),
(2, 'Reliance Smart', 'City Center Plaza', '9800002222'),
(3, 'Spencer''s', 'Metro Mall', '9800003333'),
(4, 'Local Bazaar', 'Neighborhood Kirana & Sabzi', '9800004444');

-- 2. Ingredients (with Allergen Tags)
INSERT IGNORE INTO ingredients (id, name, unit, allergen_tag) VALUES
(1, 'Basmati / Parboiled Rice', 'g', NULL),
(2, 'Whole Wheat Atta', 'g', 'GLUTEN'),
(3, 'Flattened Rice (Poha)', 'g', NULL),
(4, 'Semolina (Suji)', 'g', 'GLUTEN'),
(5, 'Gram Flour (Besan)', 'g', NULL),
(6, 'Rolled Oats', 'g', NULL),
(7, 'Toor / Moong Dal', 'g', NULL),
(8, 'Kidney Beans (Rajma)', 'g', NULL),
(9, 'Chickpeas (Chana)', 'g', NULL),
(10, 'Fresh Paneer', 'g', 'DAIRY'),
(11, 'Fresh Curd (Dahi)', 'g', 'DAIRY'),
(12, 'Toned Milk', 'ml', 'DAIRY'),
(13, 'Farm Eggs', 'pcs', 'EGG'),
(14, 'Chicken Curry Cut', 'g', NULL),
(15, 'Mixed Seasonal Vegetables', 'g', NULL),
(16, 'Onion & Tomato', 'g', NULL),
(17, 'Potatoes', 'g', NULL),
(18, 'Bananas', 'pcs', NULL),
(19, 'Idli Batter', 'g', NULL),
(20, 'Roasted Peanuts', 'g', 'PEANUTS'),
(21, 'Puffed Rice (Muri)', 'g', NULL),
(22, 'Cooking Oil & Spices', 'ml', NULL);

-- 3. Indian Dishes (Breakfast, Lunch, Dinner, Snacks)
INSERT IGNORE INTO dishes (id, name, meal_type, diet_type, calories, protein_grams, base_cost_per_person) VALUES
(1, 'Kanda Poha (No Peanuts)', 'BREAKFAST', 'VEG', 290, 7, 24.0),
(2, 'Classic Peanut Poha', 'BREAKFAST', 'VEG', 340, 10, 28.0),
(3, 'Vegetable Upma', 'BREAKFAST', 'VEG', 310, 8, 26.0),
(4, 'Idli & Sambar', 'BREAKFAST', 'VEG', 330, 11, 32.0),
(5, 'Besan Chilla with Chutney', 'BREAKFAST', 'VEG', 300, 13, 27.0),
(6, 'Oats & Banana Bowl', 'BREAKFAST', 'VEG', 320, 11, 30.0),

(7, 'Rice, Dal & Mixed Vegetables', 'LUNCH', 'VEG', 560, 17, 46.0),
(8, 'Rice, Rajma & Salad', 'LUNCH', 'VEG', 590, 20, 50.0),
(9, 'Rice, Egg Curry & Sabzi', 'LUNCH', 'EGGETARIAN', 610, 24, 56.0),
(10, 'Rice, Chana Masala & Salad', 'LUNCH', 'VEG', 580, 19, 48.0),
(11, 'Homestyle Chicken Curry & Rice', 'LUNCH', 'NON_VEG', 660, 34, 78.0),

(12, 'Roti & Paneer Curry', 'DINNER', 'VEG', 540, 22, 64.0),
(13, 'Vegetable Khichdi', 'DINNER', 'VEG', 470, 16, 38.0),
(14, 'Roti & Mixed Dal', 'DINNER', 'VEG', 460, 17, 36.0),
(15, 'Vegetable Pulao & Curd', 'DINNER', 'VEG', 510, 14, 44.0),
(16, 'Egg Bhurji & Roti', 'DINNER', 'EGGETARIAN', 520, 23, 48.0),

(17, 'Jhalmuri (Puffed Rice Mix)', 'SNACKS', 'VEG', 180, 4, 14.0),
(18, 'Masala Peanut Chaat', 'SNACKS', 'VEG', 240, 9, 18.0);

-- 4. Dish -> Ingredient Mapping (qty_per_person)
INSERT IGNORE INTO dish_ingredients (id, dish_id, ingredient_id, qty_per_person) VALUES
(1, 1, 3, 75), (2, 1, 16, 50), (3, 1, 17, 40), (4, 1, 22, 15),
(5, 2, 3, 70), (6, 2, 20, 20), (7, 2, 16, 45), (8, 2, 22, 15),
(9, 3, 4, 75), (10, 3, 15, 60), (11, 3, 16, 40), (12, 3, 22, 15),
(13, 4, 19, 150), (14, 4, 7, 30), (15, 4, 15, 50), (16, 4, 22, 12),
(17, 5, 5, 75), (18, 5, 16, 55), (19, 5, 22, 15),
(20, 6, 6, 60), (21, 6, 12, 180), (22, 6, 18, 1),

(23, 7, 1, 110), (24, 7, 7, 50), (25, 7, 15, 120), (26, 7, 16, 60), (27, 7, 22, 20),
(28, 8, 1, 110), (29, 8, 8, 65), (30, 8, 16, 90), (31, 8, 22, 20),
(32, 9, 1, 110), (33, 9, 13, 2), (34, 9, 17, 70), (35, 9, 16, 80), (36, 9, 22, 22),
(37, 10, 1, 110), (38, 10, 9, 65), (39, 10, 16, 90), (40, 10, 22, 20),
(41, 11, 1, 110), (42, 11, 14, 140), (43, 11, 17, 60), (44, 11, 16, 90), (45, 11, 22, 25),

(46, 12, 2, 100), (47, 12, 10, 75), (48, 12, 16, 80), (49, 12, 22, 20),
(50, 13, 1, 80), (51, 13, 7, 50), (52, 13, 15, 100), (53, 13, 17, 50), (54, 13, 22, 15),
(55, 14, 2, 100), (56, 14, 7, 55), (57, 14, 16, 60), (58, 14, 22, 15),
(59, 15, 1, 105), (60, 15, 15, 110), (61, 15, 11, 80), (62, 15, 22, 18),
(63, 16, 2, 100), (64, 16, 13, 2), (65, 16, 16, 80), (66, 16, 22, 18),

(67, 17, 21, 50), (68, 17, 16, 40), (69, 17, 22, 8),
(70, 18, 20, 45), (71, 18, 16, 45);

-- 5. Shop Inventory (price_per_unit across 4 Retail Shops)
INSERT IGNORE INTO shop_inventory (id, shop_id, ingredient_id, price_per_unit, in_stock) VALUES
-- DMart (Shop 1)
(1, 1, 1, 0.058, true), (2, 1, 2, 0.042, true), (3, 1, 3, 0.064, true), (4, 1, 4, 0.058, true),
(5, 1, 5, 0.086, true), (6, 1, 6, 0.142, true), (7, 1, 7, 0.141, true), (8, 1, 8, 0.148, true),
(9, 1, 9, 0.132, true), (10, 1, 10, 0.395, true), (11, 1, 11, 0.084, true), (12, 1, 12, 0.059, true),
(13, 1, 13, 7.00, true), (14, 1, 14, 0.230, true), (15, 1, 15, 0.062, true), (16, 1, 16, 0.047, true),
(17, 1, 17, 0.030, true), (18, 1, 18, 5.70, true), (19, 1, 19, 0.083, true), (20, 1, 20, 0.153, true),
(21, 1, 21, 0.075, true), (22, 1, 22, 0.142, true),

-- Reliance Smart (Shop 2)
(23, 2, 1, 0.062, true), (24, 2, 2, 0.046, true), (25, 2, 3, 0.069, true), (26, 2, 4, 0.063, true),
(27, 2, 5, 0.091, true), (28, 2, 6, 0.150, true), (29, 2, 7, 0.150, true), (30, 2, 8, 0.158, true),
(31, 2, 9, 0.138, true), (32, 2, 10, 0.403, true), (33, 2, 11, 0.086, true), (34, 2, 12, 0.059, true),
(35, 2, 13, 7.25, true), (36, 2, 14, 0.228, true), (37, 2, 15, 0.064, true), (38, 2, 16, 0.049, true),
(39, 2, 17, 0.031, true), (40, 2, 18, 5.90, true), (41, 2, 19, 0.086, true), (42, 2, 20, 0.163, true),
(43, 2, 21, 0.078, true), (44, 2, 22, 0.152, true),

-- Spencer's (Shop 3)
(45, 3, 1, 0.068, true), (46, 3, 2, 0.050, true), (47, 3, 3, 0.074, true), (48, 3, 4, 0.067, true),
(49, 3, 5, 0.100, true), (50, 3, 6, 0.163, true), (51, 3, 7, 0.164, true), (52, 3, 8, 0.173, true),
(53, 3, 9, 0.151, true), (54, 3, 10, 0.440, true), (55, 3, 11, 0.092, true), (56, 3, 12, 0.060, true),
(57, 3, 13, 8.00, true), (58, 3, 14, 0.255, true), (59, 3, 15, 0.070, true), (60, 3, 16, 0.053, true),
(61, 3, 17, 0.034, true), (62, 3, 18, 6.50, true), (63, 3, 19, 0.094, true), (64, 3, 20, 0.178, true),
(65, 3, 21, 0.084, true), (66, 3, 22, 0.166, true),

-- Local Bazaar (Shop 4)
(67, 4, 1, 0.061, true), (68, 4, 2, 0.046, true), (69, 4, 3, 0.066, true), (70, 4, 4, 0.062, true),
(71, 4, 5, 0.088, true), (72, 4, 6, 0.166, true), (73, 4, 7, 0.146, true), (74, 4, 8, 0.157, true),
(75, 4, 9, 0.136, true), (76, 4, 10, 0.386, true), (77, 4, 11, 0.081, true), (78, 4, 12, 0.058, true),
(79, 4, 13, 6.60, true), (80, 4, 14, 0.214, true), (81, 4, 15, 0.055, true), (82, 4, 16, 0.042, true),
(83, 4, 17, 0.027, true), (84, 4, 18, 5.00, true), (85, 4, 19, 0.086, true), (86, 4, 20, 0.156, true),
(87, 4, 21, 0.069, true), (88, 4, 22, 0.154, true);