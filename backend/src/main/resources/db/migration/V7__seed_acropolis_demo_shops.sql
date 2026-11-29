-- ==============================================================================
-- NearBuzz - V7 Seed Acropolis Institute of Technology & Research (AITR) Demo Shops
-- Purpose: Populate realistic demo listings across all 6 student service categories
--          within ~150m-650m of Acropolis Institute, Indore (22.7937 N, 75.9262 E)
--          for campus showcase demos.
-- Note: Fully idempotent — safe to re-run or apply on existing databases.
-- ==============================================================================

INSERT INTO users (email, name, role, status) VALUES
    ('aitr.hostel@nearbuzz.demo',   'Rajesh Sharma',  'VENDOR', 'ACTIVE'),
    ('aitr.mess@nearbuzz.demo',     'Sunita Verma',   'VENDOR', 'ACTIVE'),
    ('aitr.print@nearbuzz.demo',    'Aman Tiwari',    'VENDOR', 'ACTIVE'),
    ('aitr.books@nearbuzz.demo',    'Prakash Jain',   'VENDOR', 'ACTIVE'),
    ('aitr.kirana@nearbuzz.demo',   'Mahesh Patidar', 'VENDOR', 'ACTIVE'),
    ('aitr.library@nearbuzz.demo',  'Kavita Joshi',   'VENDOR', 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

-- 1. Hostel & PG (~210m from AITR gate)
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Acro Scholar Residency Boys & Girls Hostel',
       'HOSTEL_PG',
       'Who: Co-ed / Separate Wings | Meals: Yes, 3 meals included | Cooling: Both AC & Non-AC | High-speed Wi-Fi, RO water & CCTV security',
       'Plot 14, Bypass Road, Opposite Acropolis Main Gate, Manglia, Indore',
       ST_SetSRID(ST_MakePoint(75.9278, 22.7948), 4326)::geography,
       '+919826022101',
       '+919826022101',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr.hostel@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- 2. Mess & Tiffin (~180m from AITR)
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Manglia Annapurna Pure Veg Mess & Tiffin',
       'MESS_TIFFIN',
       'Food: Pure Veg | Tiffin Delivery: Yes, free nearby hostel delivery | Meals: Breakfast, Lunch & Dinner | Sunday special sweet included',
       'Shop 3, Bypass Square, Near Acropolis Bus Stop, Indore',
       ST_SetSRID(ST_MakePoint(75.9250, 22.7924), 4326)::geography,
       '+919826022102',
       '+919826022102',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr.mess@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- 3. Printing & Xerox (~260m from AITR)
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'AcroCampus Fast Print, Xerox & Project Binding',
       'PRINTING',
       'Color Printing: Both B&W and Color | Binding: Spiral & Hardbound Black-Book Thesis | Lab manuals & IEEE report printing in 10 mins',
       'Shop 7, Manglia Plaza, Acropolis Approach Road, Indore',
       ST_SetSRID(ST_MakePoint(75.9242, 22.7950), 4326)::geography,
       '+919826022103',
       '+919826022103',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr.print@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- 4. Books & Stationery (~340m from AITR)
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Engineer Choice Books, Notes & Stationery',
       'BOOKS_STATIONERY',
       'Second-hand & Semester Rental: Yes | Courses: RGPV B.Tech CS/IT/EC, MCA & MBA | Engineering drafters, calculators & lab coats stocked',
       '12 Bypass Enclave, Near Acropolis Gate 2, Indore',
       ST_SetSRID(ST_MakePoint(75.9289, 22.7922), 4326)::geography,
       '+919826022104',
       '+919826022104',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr.books@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- 5. Kirana & Essentials (~290m from AITR)
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Bypass Student Mart & Daily Kirana',
       'KIRANA',
       'Hostel Delivery: Yes within 15 mins | Chilled 20L RO Water jars, snacks, Maggie, dairy & late-night exam essentials till 11:30 PM',
       'Corner Shop 1, Manglia Bypass Road, Near Acropolis, Indore',
       ST_SetSRID(ST_MakePoint(75.9276, 22.7916), 4326)::geography,
       '+919826022105',
       '+919826022105',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr.kirana@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- 6. Study Library (~420m from AITR)
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Takshashila 24x7 AC Study Library & Quiet Pods',
       'LIBRARY',
       'Environment: Silent Full AC Hall | Open Hours: 24x7 | Fiber Wi-Fi, individual desk power sockets & personal lockers',
       '2nd Floor, Horizon Complex, Near Acropolis Bypass Road, Indore',
       ST_SetSRID(ST_MakePoint(75.9234, 22.7912), 4326)::geography,
       '+919826022106',
       '+919826022106',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr.library@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- Offerings for AITR Demo Businesses
INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'HOSTEL_ROOM', 'Double Sharing AC Room', 7500.00, 'PER_MONTH', 'AVAILABLE', '{"roomType":"Double Sharing","cooling":"AC","ac":true,"wifi":true,"vacantBeds":3,"meals":true}'::jsonb
FROM businesses b WHERE b.name = 'Acro Scholar Residency Boys & Girls Hostel'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Double Sharing AC Room');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'HOSTEL_ROOM', 'Triple Sharing Cooler Room', 5800.00, 'PER_MONTH', 'AVAILABLE', '{"roomType":"Triple Sharing","cooling":"Cooler","ac":false,"wifi":true,"vacantBeds":4,"meals":true}'::jsonb
FROM businesses b WHERE b.name = 'Acro Scholar Residency Boys & Girls Hostel'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Triple Sharing Cooler Room');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'MESS_MENU', 'Monthly Pure Veg Tiffin Plan', 2800.00, 'PER_MONTH', 'AVAILABLE', '{"veg":true,"delivery":true}'::jsonb
FROM businesses b WHERE b.name = 'Manglia Annapurna Pure Veg Mess & Tiffin'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Monthly Pure Veg Tiffin Plan');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'MESS_MENU', 'Single Trial Thali (Unlimited)', 80.00, 'PER_PLATE', 'AVAILABLE', '{"veg":true,"trial":true}'::jsonb
FROM businesses b WHERE b.name = 'Manglia Annapurna Pure Veg Mess & Tiffin'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Single Trial Thali (Unlimited)');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRINT_SERVICE', 'B&W Laser Printout (Bulk Notes)', 1.25, 'PER_PAGE', 'AVAILABLE', '{"duplex":true,"binding":true}'::jsonb
FROM businesses b WHERE b.name = 'AcroCampus Fast Print, Xerox & Project Binding'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'B&W Laser Printout (Bulk Notes)');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRINT_SERVICE', 'Major Project Hardbound Thesis Print', 240.00, 'PER_COPY', 'AVAILABLE', '{"hardbound":true,"color":true}'::jsonb
FROM businesses b WHERE b.name = 'AcroCampus Fast Print, Xerox & Project Binding'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Major Project Hardbound Thesis Print');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRODUCT_STOCK', 'RGPV B.Tech Semester Textbook Set (Rent)', 299.00, 'PER_MONTH', 'AVAILABLE', '{"rental":true,"stream":"B.Tech"}'::jsonb
FROM businesses b WHERE b.name = 'Engineer Choice Books, Notes & Stationery'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'RGPV B.Tech Semester Textbook Set (Rent)');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRODUCT_STOCK', '20L Chilled RO Water Jar (Room Delivery)', 25.00, 'PER_PIECE', 'AVAILABLE', '{"delivery":true}'::jsonb
FROM businesses b WHERE b.name = 'Bypass Student Mart & Daily Kirana'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = '20L Chilled RO Water Jar (Room Delivery)');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'LIBRARY_SEAT', '24x7 Reserved AC Study Cabin + Locker', 1100.00, 'PER_MONTH', 'AVAILABLE', '{"ac":true,"wifi":true,"24x7":true,"vacantSeats":9}'::jsonb
FROM businesses b WHERE b.name = 'Takshashila 24x7 AC Study Library & Quiet Pods'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = '24x7 Reserved AC Study Cabin + Locker');

-- Operating Hours (All 7 days open 08:00-22:00)
INSERT INTO business_hours (business_id, day_of_week, opens_at, closes_at, is_closed)
SELECT b.id, d.day_num, TIME '08:00:00', TIME '22:00:00', FALSE
FROM businesses b
CROSS JOIN (VALUES (0), (1), (2), (3), (4), (5), (6)) AS d(day_num)
WHERE b.owner_id IN (SELECT id FROM users WHERE email LIKE 'aitr.%@nearbuzz.demo')
ON CONFLICT (business_id, day_of_week) DO NOTHING;

-- Live Demo Updates Feed items for AITR Showcase
INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'MENU_UPDATE', 'Today Lunch Special: Paneer Butter Masala, Dal Tadka & Jeera Rice', 'Hot tiffins ready near Acropolis gate from 12:30 PM to 2:45 PM. Student trial thali ₹80.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'Manglia Annapurna Pure Veg Mess & Tiffin'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);

INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'ANNOUNCEMENT', '3 Double AC & 4 Cooler Beds Open for New Semester', 'Walk-in room tours open till 8 PM opposite Acropolis Main Gate. 100 Mbps Fiber Wi-Fi included.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'Acro Scholar Residency Boys & Girls Hostel'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);

INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'PRICE_CHANGE', 'Final Year Black-Book Hardbound Binding Ready in 2 Hours', 'Special AITR student batch discount on Spiral & Gold-Embossed Hardbound Project Reports.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'AcroCampus Fast Print, Xerox & Project Binding'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);
