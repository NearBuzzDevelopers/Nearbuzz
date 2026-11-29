-- ==============================================================================
-- NearBuzz - V8 Seed More Acropolis Institute (AITR) Demo Businesses
-- Purpose: Expand campus coverage around Acropolis Institute (22.7937 N, 75.9262 E)
--          with 12 additional varied listings (3 total per category across
--          190m-780m) for AI search, compare modals, and radius demos.
-- Note: Fully idempotent and safe to run on existing databases.
-- ==============================================================================

INSERT INTO users (email, name, role, status) VALUES
    ('aitr2.hostel@nearbuzz.demo',   'Meena Kulkarni',  'VENDOR', 'ACTIVE'),
    ('aitr3.hostel@nearbuzz.demo',   'Vikram Chauhan',  'VENDOR', 'ACTIVE'),
    ('aitr2.mess@nearbuzz.demo',     'Ramesh Yadav',    'VENDOR', 'ACTIVE'),
    ('aitr3.mess@nearbuzz.demo',     'Neha Kothari',    'VENDOR', 'ACTIVE'),
    ('aitr2.print@nearbuzz.demo',    'Sandeep Verma',   'VENDOR', 'ACTIVE'),
    ('aitr3.print@nearbuzz.demo',    'Rohit Soni',      'VENDOR', 'ACTIVE'),
    ('aitr2.books@nearbuzz.demo',    'Ankit Dubey',     'VENDOR', 'ACTIVE'),
    ('aitr3.books@nearbuzz.demo',    'Pooja Agrawal',   'VENDOR', 'ACTIVE'),
    ('aitr2.kirana@nearbuzz.demo',   'Harish Patel',    'VENDOR', 'ACTIVE'),
    ('aitr3.kirana@nearbuzz.demo',   'Dinesh Malviya',  'VENDOR', 'ACTIVE'),
    ('aitr2.library@nearbuzz.demo',  'Alka Saxena',     'VENDOR', 'ACTIVE'),
    ('aitr3.library@nearbuzz.demo',  'Gaurav Mishra',   'VENDOR', 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

-- ── HOSTELS & PGs ─────────────────────────────────────────────────────────────
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Manglia Greenview Girls Hostel & PG',
       'HOSTEL_PG',
       'Who: Girls only | Meals: Yes, 3 meals included | Cooling: Both AC & Non-AC | Biometric gate, female warden & 100 Mbps Wi-Fi',
       '18 Manglia Enclave, Near Acropolis North Road, Indore',
       ST_SetSRID(ST_MakePoint(75.9245, 22.7959), 4326)::geography,
       '+919826022201',
       '+919826022201',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr2.hostel@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Bypass Horizon Boys Residency',
       'HOSTEL_PG',
       'Who: Boys only | Meals: Yes, 2 meals included | Cooling: Both AC & Non-AC | Laundry, parking & study table in every room',
       'Plot 9, Bypass Service Lane, Manglia Square, Indore',
       ST_SetSRID(ST_MakePoint(75.9312, 22.7905), 4326)::geography,
       '+919826022202',
       '+919826022202',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr3.hostel@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- ── MESS & TIFFIN ─────────────────────────────────────────────────────────────
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Indori Zaika Home Tiffin & Mess',
       'MESS_TIFFIN',
       'Food: Veg & Non-Veg | Tiffin Delivery: Yes, free nearby delivery | Meals: Lunch & Dinner | Sunday special biryani & sweet',
       'Shop 11, Manglia Bypass Road, Near Acropolis Gate, Indore',
       ST_SetSRID(ST_MakePoint(75.9231, 22.7945), 4326)::geography,
       '+919826022203',
       '+919826022203',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr2.mess@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Shree Ganesh Jain & Satvik Bhojanalaya',
       'MESS_TIFFIN',
       'Food: Pure Veg (Jain Friendly) | Tiffin Delivery: Dine-in & Pickup only | Meals: Lunch & Dinner | Zero-palm-oil home cooking',
       '24 Shanti Nagar, Off Bypass Road, Manglia, Indore',
       ST_SetSRID(ST_MakePoint(75.9296, 22.7966), 4326)::geography,
       '+919826022204',
       '+919826022204',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr3.mess@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- ── PRINTING & XEROX ──────────────────────────────────────────────────────────
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Bypass Digital Print, Plotter & CAD Center',
       'PRINTING',
       'Color Printing: Both B&W and Color | Binding: Spiral & Hardbound | A0/A1 CAD architectural sheets & poster printing',
       'Shop 2, Sai Arcade, Manglia Bypass, Indore',
       ST_SetSRID(ST_MakePoint(75.9218, 22.7929), 4326)::geography,
       '+919826022205',
       '+919826022205',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr2.print@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Campus Edge Express Xerox & Spiral Lab',
       'PRINTING',
       'Color Printing: Both B&W and Color | Binding: Spiral & Lamination | WhatsApp PDF upload for zero-wait pickup between lectures',
       'Opposite Acropolis Hostel Lane, Manglia, Indore',
       ST_SetSRID(ST_MakePoint(75.9269, 22.7958), 4326)::geography,
       '+919826022206',
       '+919826022206',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr3.print@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- ── BOOKS & STATIONERY ────────────────────────────────────────────────────────
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Acro Student Book Depot & Used Bank',
       'BOOKS_STATIONERY',
       'Second-hand & Semester Rental: Yes | Courses: RGPV B.Tech, BCA, Pharmacy & GATE | Buyback guarantee at end of semester',
       'Shop 5, Bypass Square Complex, Near Acropolis, Indore',
       ST_SetSRID(ST_MakePoint(75.9255, 22.7911), 4326)::geography,
       '+919826022207',
       '+919826022207',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr2.books@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Malwa Drafting, Lab Coat & Stationery Hub',
       'BOOKS_STATIONERY',
       'Second-hand & Rental: Yes | Stocked: Mini-drafters, Casio fx-991EX calculators, engineering drawing sheets & lab aprons',
       '14 Tech Park Lane, Bypass Road, Manglia, Indore',
       ST_SetSRID(ST_MakePoint(75.9301, 22.7942), 4326)::geography,
       '+919826022208',
       '+919826022208',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr3.books@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- ── KIRANA & ESSENTIALS ───────────────────────────────────────────────────────
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Acro Gate 24x7 Quick Mart & Milk Dairy',
       'KIRANA',
       'Hostel Delivery: Yes | Fresh Sanchi milk, curd, coffee, energy drinks, snacks & toiletries open right near AITR gate',
       'Shop 1, Acropolis Approach Road, Manglia, Indore',
       ST_SetSRID(ST_MakePoint(75.9251, 22.7951), 4326)::geography,
       '+919826022209',
       '+919826022209',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr2.kirana@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Manglia Super Provision & Student Ration',
       'KIRANA',
       'Hostel Delivery: Yes | Monthly dry-ration combos, laundry buckets, kettles, tea & midnight Maggi boxes delivered to PG rooms',
       'Manglia Main Market, Near Bypass Crossing, Indore',
       ST_SetSRID(ST_MakePoint(75.9328, 22.7972), 4326)::geography,
       '+919826022210',
       '+919826022210',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr3.kirana@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- ── STUDY LIBRARIES ───────────────────────────────────────────────────────────
INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Saraswati Silent Reading Hall & Wi-Fi Zone',
       'LIBRARY',
       'Environment: Quiet Study Hall | Open Hours: 6 AM – 11:30 PM | Comfortable ergonomic chairs, cool drinking water & fiber Wi-Fi',
       '1st Floor, Vishwakarma Heights, Near Acropolis, Indore',
       ST_SetSRID(ST_MakePoint(75.9284, 22.7961), 4326)::geography,
       '+919826022211',
       '+919826022211',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr2.library@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

INSERT INTO businesses (owner_id, name, category, description, address, location, phone, whatsapp, status, verification_status)
SELECT u.id,
       'Pinnacle Exam Prep AC Library & Cubicles',
       'LIBRARY',
       'Environment: Private Wooden Cubicles (Full AC) | Open Hours: 24x7 | Dedicated GATE/CAT preparation floor with locker & tea counter',
       '3rd Floor, Bypass Corporate Arcade, Manglia, Indore',
       ST_SetSRID(ST_MakePoint(75.9204, 22.7975), 4326)::geography,
       '+919826022212',
       '+919826022212',
       'OPEN',
       'VERIFIED'
FROM users u
WHERE u.email = 'aitr3.library@nearbuzz.demo'
  AND NOT EXISTS (SELECT 1 FROM businesses b WHERE b.owner_id = u.id);

-- ── OFFERINGS ─────────────────────────────────────────────────────────────────
INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'HOSTEL_ROOM', 'Double Sharing AC Room', 8400.00, 'PER_MONTH', 'AVAILABLE', '{"roomType":"Double Sharing","cooling":"AC","ac":true,"wifi":true,"vacantBeds":2,"meals":true}'::jsonb
FROM businesses b WHERE b.name = 'Manglia Greenview Girls Hostel & PG'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Double Sharing AC Room');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'HOSTEL_ROOM', 'Triple Sharing Cooler Room', 6200.00, 'PER_MONTH', 'AVAILABLE', '{"roomType":"Triple Sharing","cooling":"Cooler","ac":false,"wifi":true,"vacantBeds":5,"meals":true}'::jsonb
FROM businesses b WHERE b.name = 'Manglia Greenview Girls Hostel & PG'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Triple Sharing Cooler Room');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'HOSTEL_ROOM', 'Double Sharing AC Room', 7200.00, 'PER_MONTH', 'AVAILABLE', '{"roomType":"Double Sharing","cooling":"AC","ac":true,"wifi":true,"vacantBeds":3,"meals":true}'::jsonb
FROM businesses b WHERE b.name = 'Bypass Horizon Boys Residency'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Double Sharing AC Room');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'HOSTEL_ROOM', 'Triple Sharing Non-AC Budget Room', 5200.00, 'PER_MONTH', 'AVAILABLE', '{"roomType":"Triple Sharing","cooling":"Non-AC","ac":false,"wifi":true,"vacantBeds":6,"meals":true}'::jsonb
FROM businesses b WHERE b.name = 'Bypass Horizon Boys Residency'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Triple Sharing Non-AC Budget Room');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'MESS_MENU', 'Monthly Home Style Tiffin (Lunch + Dinner)', 3100.00, 'PER_MONTH', 'AVAILABLE', '{"veg":true,"nonVeg":true,"delivery":true}'::jsonb
FROM businesses b WHERE b.name = 'Indori Zaika Home Tiffin & Mess'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Monthly Home Style Tiffin (Lunch + Dinner)');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'MESS_MENU', 'Monthly Pure Veg & Jain Thali Pass', 2500.00, 'PER_MONTH', 'AVAILABLE', '{"veg":true,"jain":true}'::jsonb
FROM businesses b WHERE b.name = 'Shree Ganesh Jain & Satvik Bhojanalaya'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Monthly Pure Veg & Jain Thali Pass');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRINT_SERVICE', 'A0/A1 CAD Engineering Sheet Print', 35.00, 'PER_SHEET', 'AVAILABLE', '{"plotter":true,"color":true}'::jsonb
FROM businesses b WHERE b.name = 'Bypass Digital Print, Plotter & CAD Center'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'A0/A1 CAD Engineering Sheet Print');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRINT_SERVICE', 'Bulk Lecture Notes B&W Xerox', 0.90, 'PER_PAGE', 'AVAILABLE', '{"duplex":true,"spiral":true}'::jsonb
FROM businesses b WHERE b.name = 'Campus Edge Express Xerox & Spiral Lab'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Bulk Lecture Notes B&W Xerox');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRODUCT_STOCK', 'Shivani Question Bank + Solved Notes Combo', 120.00, 'PER_PIECE', 'AVAILABLE', '{"usedBooks":true,"stream":"RGPV"}'::jsonb
FROM businesses b WHERE b.name = 'Acro Student Book Depot & Used Bank'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Shivani Question Bank + Solved Notes Combo');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRODUCT_STOCK', 'Engineering Mini-Drafter + Sheet Container', 320.00, 'PER_SET', 'AVAILABLE', '{"stationery":true}'::jsonb
FROM businesses b WHERE b.name = 'Malwa Drafting, Lab Coat & Stationery Hub'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Engineering Mini-Drafter + Sheet Container');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRODUCT_STOCK', 'Fresh Milk + Instant Snacks Late-Night Pack', 20.00, 'PER_PIECE', 'AVAILABLE', '{"delivery":true}'::jsonb
FROM businesses b WHERE b.name = 'Acro Gate 24x7 Quick Mart & Milk Dairy'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Fresh Milk + Instant Snacks Late-Night Pack');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'PRODUCT_STOCK', 'Monthly PG Grocery & Dry Ration Bundle', 199.00, 'PER_PACK', 'AVAILABLE', '{"delivery":true}'::jsonb
FROM businesses b WHERE b.name = 'Manglia Super Provision & Student Ration'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Monthly PG Grocery & Dry Ration Bundle');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'LIBRARY_SEAT', 'Full-Day Reserved Desk (Quiet Zone)', 750.00, 'PER_MONTH', 'AVAILABLE', '{"ac":false,"wifi":true,"vacantSeats":14}'::jsonb
FROM businesses b WHERE b.name = 'Saraswati Silent Reading Hall & Wi-Fi Zone'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Full-Day Reserved Desk (Quiet Zone)');

INSERT INTO offerings (business_id, offering_type, title, price, pricing_unit, status, attributes)
SELECT b.id, 'LIBRARY_SEAT', 'Private AC Wooden Cubicle (24x7)', 1350.00, 'PER_MONTH', 'AVAILABLE', '{"ac":true,"wifi":true,"24x7":true,"vacantSeats":5}'::jsonb
FROM businesses b WHERE b.name = 'Pinnacle Exam Prep AC Library & Cubicles'
  AND NOT EXISTS (SELECT 1 FROM offerings o WHERE o.business_id = b.id AND o.title = 'Private AC Wooden Cubicle (24x7)');

-- Operating Hours (All 7 days 08:00-22:00)
INSERT INTO business_hours (business_id, day_of_week, opens_at, closes_at, is_closed)
SELECT b.id, d.day_num, TIME '08:00:00', TIME '22:00:00', FALSE
FROM businesses b
CROSS JOIN (VALUES (0), (1), (2), (3), (4), (5), (6)) AS d(day_num)
WHERE b.owner_id IN (
    SELECT id FROM users WHERE email LIKE 'aitr2.%@nearbuzz.demo' OR email LIKE 'aitr3.%@nearbuzz.demo'
)
ON CONFLICT (business_id, day_of_week) DO NOTHING;

-- Extra Live Updates Feed items
INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'ANNOUNCEMENT', '2 Girls AC Beds & 5 Cooler Seats Opened for Next Month', 'Female warden on campus, biometric gate, 100 Mbps Wi-Fi and home-cooked meals included.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'Manglia Greenview Girls Hostel & PG'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);

INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'MENU_UPDATE', 'Special Jain & No-Onion-Garlic Lunch Ready', 'Fresh Dal Tadka, Mix Veg, Phulka & Chaas ready 12:15 PM – 2:30 PM near Bypass Road.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'Shree Ganesh Jain & Satvik Bhojanalaya'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);

INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'STOCK_ARRIVAL', 'New Sem B.Tech & GATE Solved Guides Restocked', '50% rental & buyback offer on RGPV 3rd–7th semester textbooks and mini-drafters.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'Acro Student Book Depot & Used Bank'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);

INSERT INTO updates (business_id, update_type, title, content, expires_at)
SELECT b.id, 'ANNOUNCEMENT', '5 Private GATE/CAT AC Cubicles Vacant Now', 'Free 1-day trial pass for Acropolis students with college ID.', NOW() + INTERVAL '30 days'
FROM businesses b WHERE b.name = 'Pinnacle Exam Prep AC Library & Cubicles'
  AND NOT EXISTS (SELECT 1 FROM updates u WHERE u.business_id = b.id);
