-- Run this in MySQL Workbench (or replace shop + shop_inventory in data.sql)
-- Aligns retail shop names & per-unit rates with realistic Indian Blinkit / BigBasket / JioMart / DMart prices (within ~₹100 cart proximity)

UPDATE retail_shops SET shop_name = 'Blinkit', location = '10-Min Online Delivery' WHERE id = 1;
UPDATE retail_shops SET shop_name = 'BigBasket', location = 'Online Supermarket' WHERE id = 2;
UPDATE retail_shops SET shop_name = 'JioMart', location = 'Reliance Smart / Online' WHERE id = 3;
UPDATE retail_shops SET shop_name = 'DMart', location = 'Nearest Hypermarket' WHERE id = 4;

-- Realistic 2026 Indian retail rates (per 1g / 1ml / 1pc):
-- Rice ~₹95/kg (0.095), Atta ~₹52/kg (0.052), Poha ~₹82/kg (0.082), Suji ~₹72/kg (0.072),
-- Besan ~₹115/kg (0.115), Oats ~₹185/kg (0.185), Dal ~₹175/kg (0.175), Rajma ~₹185/kg (0.185),
-- Chana ~₹160/kg (0.160), Paneer ~₹480/kg (0.480), Curd ~₹95/kg (0.095), Milk ~₹62/L (0.062),
-- Eggs ~₹8.50/pc, Chicken ~₹260/kg (0.260), Mixed Veg ~₹75/kg (0.075), Onion-Tomato ~₹52/kg (0.052),
-- Potato ~₹34/kg (0.034), Banana ~₹7/pc, Idli Batter ~₹95/kg (0.095), Peanuts ~₹190/kg (0.190),
-- Muri ~₹85/kg (0.085), Cooking Oil & Spices ~₹165/L (0.165)

INSERT INTO shop_inventory (id, shop_id, ingredient_id, price_per_unit, in_stock) VALUES
-- Blinkit (Shop 1)
(1, 1, 1, 0.098, true), (2, 1, 2, 0.054, true), (3, 1, 3, 0.084, true), (4, 1, 4, 0.074, true),
(5, 1, 5, 0.118, true), (6, 1, 6, 0.190, true), (7, 1, 7, 0.178, true), (8, 1, 8, 0.190, true),
(9, 1, 9, 0.164, true), (10, 1, 10, 0.490, true), (11, 1, 11, 0.098, true), (12, 1, 12, 0.064, true),
(13, 1, 13, 8.80, true), (14, 1, 14, 0.275, true), (15, 1, 15, 0.080, true), (16, 1, 16, 0.055, true),
(17, 1, 17, 0.036, true), (18, 1, 18, 7.50, true), (19, 1, 19, 0.098, true), (20, 1, 20, 0.195, true),
(21, 1, 21, 0.088, true), (22, 1, 22, 0.170, true),

-- BigBasket (Shop 2)
(23, 2, 1, 0.095, true), (24, 2, 2, 0.052, true), (25, 2, 3, 0.082, true), (26, 2, 4, 0.072, true),
(27, 2, 5, 0.114, true), (28, 2, 6, 0.185, true), (29, 2, 7, 0.174, true), (30, 2, 8, 0.186, true),
(31, 2, 9, 0.160, true), (32, 2, 10, 0.480, true), (33, 2, 11, 0.095, true), (34, 2, 12, 0.062, true),
(35, 2, 13, 8.50, true), (36, 2, 14, 0.265, true), (37, 2, 15, 0.075, true), (38, 2, 16, 0.052, true),
(39, 2, 17, 0.034, true), (40, 2, 18, 7.00, true), (41, 2, 19, 0.095, true), (42, 2, 20, 0.188, true),
(43, 2, 21, 0.085, true), (44, 2, 22, 0.165, true),

-- JioMart (Shop 3)
(45, 3, 1, 0.092, true), (46, 3, 2, 0.050, true), (47, 3, 3, 0.079, true), (48, 3, 4, 0.069, true),
(49, 3, 5, 0.110, true), (50, 3, 6, 0.180, true), (51, 3, 7, 0.170, true), (52, 3, 8, 0.180, true),
(53, 3, 9, 0.155, true), (54, 3, 10, 0.470, true), (55, 3, 11, 0.092, true), (56, 3, 12, 0.062, true),
(57, 3, 13, 8.30, true), (58, 3, 14, 0.255, true), (59, 3, 15, 0.072, true), (60, 3, 16, 0.050, true),
(61, 3, 17, 0.032, true), (62, 3, 18, 6.80, true), (63, 3, 19, 0.092, true), (64, 3, 20, 0.182, true),
(65, 3, 21, 0.082, true), (66, 3, 22, 0.160, true),

-- DMart (Shop 4)
(67, 4, 1, 0.089, true), (68, 4, 2, 0.048, true), (69, 4, 3, 0.076, true), (70, 4, 4, 0.067, true),
(71, 4, 5, 0.106, true), (72, 4, 6, 0.175, true), (73, 4, 7, 0.165, true), (74, 4, 8, 0.176, true),
(75, 4, 9, 0.150, true), (76, 4, 10, 0.460, true), (77, 4, 11, 0.090, true), (78, 4, 12, 0.060, true),
(79, 4, 13, 8.00, true), (80, 4, 14, 0.250, true), (81, 4, 15, 0.070, true), (82, 4, 16, 0.048, true),
(83, 4, 17, 0.030, true), (84, 4, 18, 6.50, true), (85, 4, 19, 0.090, true), (86, 4, 20, 0.178, true),
(87, 4, 21, 0.080, true), (88, 4, 22, 0.156, true)
ON DUPLICATE KEY UPDATE price_per_unit = VALUES(price_per_unit), in_stock = VALUES(in_stock);
