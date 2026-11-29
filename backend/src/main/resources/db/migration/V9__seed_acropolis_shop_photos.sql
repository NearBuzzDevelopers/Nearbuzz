-- ==============================================================================
-- NearBuzz - V9 Seed Room & Food Photos for Showcase Shops
-- Purpose: Attach realistic room interior photos to Hostel rooms, Lunch & Dinner
--          thali photos to Mess daily menus, coverPhotoUrl metadata for Discover
--          cards, and Gallery Photos rows in business_photos.
-- Note: Safe and idempotent on PostgreSQL/Supabase.
-- ==============================================================================

-- 1. Hostel Room Photos (offerings.attributes.photos)
UPDATE offerings o
SET attributes = COALESCE(o.attributes, '{}'::jsonb) || '{"photos":["/images/demo/room-girls-pg.jpg","/images/demo/room-ac-double.jpg"]}'::jsonb
FROM businesses b
WHERE o.business_id = b.id
  AND b.name = 'Manglia Greenview Girls Hostel & PG'
  AND o.offering_type = 'HOSTEL_ROOM'
  AND o.title = 'Double Sharing AC Room';

UPDATE offerings o
SET attributes = COALESCE(o.attributes, '{}'::jsonb) || '{"photos":["/images/demo/room-triple-budget.jpg","/images/demo/room-girls-pg.jpg"]}'::jsonb
FROM businesses b
WHERE o.business_id = b.id
  AND b.name = 'Manglia Greenview Girls Hostel & PG'
  AND o.offering_type = 'HOSTEL_ROOM'
  AND o.title <> 'Double Sharing AC Room';

UPDATE offerings o
SET attributes = COALESCE(o.attributes, '{}'::jsonb) || '{"photos":["/images/demo/room-ac-double.jpg","/images/verticals/hostel.jpg"]}'::jsonb
FROM businesses b
WHERE o.business_id = b.id
  AND b.name IN ('Acro Scholar Residency Boys & Girls Hostel', 'Bypass Horizon Boys Residency', 'Sai Krupa Boys & Girls Hostel')
  AND o.offering_type = 'HOSTEL_ROOM'
  AND o.title = 'Double Sharing AC Room';

UPDATE offerings o
SET attributes = COALESCE(o.attributes, '{}'::jsonb) || '{"photos":["/images/demo/room-triple-budget.jpg","/images/demo/room-ac-double.jpg"]}'::jsonb
FROM businesses b
WHERE o.business_id = b.id
  AND b.name IN ('Acro Scholar Residency Boys & Girls Hostel', 'Bypass Horizon Boys Residency', 'Sai Krupa Boys & Girls Hostel')
  AND o.offering_type = 'HOSTEL_ROOM'
  AND o.title <> 'Double Sharing AC Room';

-- 2. Hostel Metadata (distinct Discover covers + rules/facilities)
UPDATE businesses
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "coverPhotoUrl": "/images/demo/room-ac-double.jpg",
  "hostelRules": {
    "forWhom": "Co-ed",
    "deposit": "1 Month Rent",
    "electricity": "Included",
    "curfew": "10:30 PM",
    "facilities": ["High-Speed Wi-Fi", "Attached Bathroom", "RO Drinking Water", "Laundry Included", "CCTV Security", "24x7 Power Backup"]
  }
}'::jsonb
WHERE name = 'Acro Scholar Residency Boys & Girls Hostel';

UPDATE businesses
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "coverPhotoUrl": "/images/demo/room-girls-pg.jpg",
  "hostelRules": {
    "forWhom": "Girls Only",
    "deposit": "1 Month Rent",
    "electricity": "As per Meter",
    "curfew": "9:30 PM",
    "facilities": ["High-Speed Wi-Fi", "Attached Bathroom", "RO Drinking Water", "Female Warden", "Biometric Gate", "Hot Water Geyser"]
  }
}'::jsonb
WHERE name = 'Manglia Greenview Girls Hostel & PG';

UPDATE businesses
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "coverPhotoUrl": "/images/demo/room-triple-budget.jpg",
  "hostelRules": {
    "forWhom": "Boys Only",
    "deposit": "₹3,000 Fixed",
    "electricity": "Included",
    "curfew": "11:00 PM",
    "facilities": ["High-Speed Wi-Fi", "Study Table", "Bike Parking", "RO Drinking Water", "Laundry Included"]
  }
}'::jsonb
WHERE name = 'Bypass Horizon Boys Residency';

-- 3. Mess Metadata (Lunch & Dinner food photos + Today's Fresh Menu + Discover covers)
UPDATE businesses
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "coverPhotoUrl": "/images/demo/food-veg-thali.jpg",
  "messSettings": {
    "foodType": "Pure Veg Only",
    "trialAvailable": true,
    "trialPrice": "80",
    "facilities": ["RO Drinking Water", "Free Hostel Tiffin Delivery", "Sunday Special Feast", "Hygienic Kitchen"]
  },
  "todayMenu": {
    "lunch": {
      "items": "Paneer Butter Masala, Yellow Dal Tadka, Jeera Rice, 4 Tawa Phulka Rotis, Cucumber Salad & Mint Chutney",
      "specialDish": "Paneer Butter Masala",
      "photoUrl": "/images/demo/food-veg-thali.jpg",
      "photoTime": "12:15 PM Today",
      "publishedAt": "Updated Today 12:15 PM"
    },
    "dinner": {
      "items": "Kadai Paneer, Dal Fry, Steamed Rice, 4 Butter Chapatis, Boondi Raita & Hot Gulab Jamun",
      "specialDish": "Gulab Jamun Special",
      "photoUrl": "/images/demo/food-dinner-paneer.jpg",
      "photoTime": "7:30 PM Today",
      "publishedAt": "Updated Today 7:30 PM"
    }
  }
}'::jsonb
WHERE name IN ('Manglia Annapurna Pure Veg Mess & Tiffin', 'Malwa Home Style Veg Mess');

UPDATE businesses
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "coverPhotoUrl": "/images/demo/food-dinner-paneer.jpg",
  "messSettings": {
    "foodType": "Veg & Non-Veg (Separate Kitchen)",
    "trialAvailable": true,
    "trialPrice": "95",
    "facilities": ["Home-Style Tadka", "Tiffin Delivery", "Weekly Non-Veg Option", "RO Drinking Water"]
  },
  "todayMenu": {
    "lunch": {
      "items": "Rajma Masala, Aloo Gobhi Fry, Steamed Basmati Rice, 4 Soft Chapatis & Pickle",
      "specialDish": "Indori Rajma Chawal",
      "photoUrl": "/images/verticals/mess.jpg",
      "photoTime": "12:30 PM Today",
      "publishedAt": "Updated Today 12:30 PM"
    },
    "dinner": {
      "items": "Kadai Paneer / Egg Curry (Optional), Dal Fry, Jeera Rice, 4 Butter Rotis & Raita",
      "specialDish": "Kadai Paneer + Raita",
      "photoUrl": "/images/demo/food-dinner-paneer.jpg",
      "photoTime": "7:45 PM Today",
      "publishedAt": "Updated Today 7:45 PM"
    }
  }
}'::jsonb
WHERE name = 'Indori Zaika Home Tiffin & Mess';

UPDATE businesses
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "coverPhotoUrl": "/images/verticals/mess.jpg",
  "messSettings": {
    "foodType": "Pure Veg & Jain Thali",
    "trialAvailable": true,
    "trialPrice": "70",
    "facilities": ["No Onion/Garlic Option", "100% Desi Ghee Phulka", "RO Water", "Quiet Dining Hall"]
  },
  "todayMenu": {
    "lunch": {
      "items": "Moong Dal Tadka, Fresh Bhindi Masala, Jeera Rice, 5 Desi-Ghee Phulkas & Spiced Chaas",
      "specialDish": "Satvik Jain Thali",
      "photoUrl": "/images/demo/food-veg-thali.jpg",
      "photoTime": "12:00 PM Today",
      "publishedAt": "Updated Today 12:00 PM"
    },
    "dinner": {
      "items": "Sev Tamatar, Plain Dal, Steamed Rice, 4 Phulka Rotis & Sweet Kheer",
      "specialDish": "Malwa Sev Tamatar",
      "photoUrl": "/images/verticals/mess.jpg",
      "photoTime": "7:15 PM Today",
      "publishedAt": "Updated Today 7:15 PM"
    }
  }
}'::jsonb
WHERE name = 'Shree Ganesh Jain & Satvik Bhojanalaya';

-- 4. Business Gallery Photos (business_photos table for Shop Details modal gallery)
INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/room-ac-double.jpg', '/images/demo/room-ac-double.jpg', 'Double Sharing AC Room Interior', 0
FROM businesses b WHERE b.name = 'Acro Scholar Residency Boys & Girls Hostel'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/room-ac-double.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/room-triple-budget.jpg', '/images/demo/room-triple-budget.jpg', 'Triple Sharing Student Room & Desks', 1
FROM businesses b WHERE b.name = 'Acro Scholar Residency Boys & Girls Hostel'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/room-triple-budget.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/hostel-ext.jpg', '/images/verticals/hostel.jpg', 'Residency Common Hall & Study Area', 2
FROM businesses b WHERE b.name = 'Acro Scholar Residency Boys & Girls Hostel'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/hostel-ext.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/room-girls-pg.jpg', '/images/demo/room-girls-pg.jpg', 'Girls PG Twin AC Room', 0
FROM businesses b WHERE b.name = 'Manglia Greenview Girls Hostel & PG'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/room-girls-pg.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/room-triple-budget.jpg', '/images/demo/room-triple-budget.jpg', 'Three Sharing Study Room', 1
FROM businesses b WHERE b.name = 'Manglia Greenview Girls Hostel & PG'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/room-triple-budget.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/room-triple-budget.jpg', '/images/demo/room-triple-budget.jpg', 'Boys Residency Triple Sharing Room', 0
FROM businesses b WHERE b.name = 'Bypass Horizon Boys Residency'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/room-triple-budget.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/room-ac-double.jpg', '/images/demo/room-ac-double.jpg', 'Double AC Room Option', 1
FROM businesses b WHERE b.name = 'Bypass Horizon Boys Residency'
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/room-ac-double.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/food-veg-thali.jpg', '/images/demo/food-veg-thali.jpg', 'Today Fresh Lunch Thali', 0
FROM businesses b WHERE b.name IN ('Manglia Annapurna Pure Veg Mess & Tiffin', 'Shree Ganesh Jain & Satvik Bhojanalaya')
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/food-veg-thali.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/food-dinner-paneer.jpg', '/images/demo/food-dinner-paneer.jpg', 'Evening Dinner Special Thali', 1
FROM businesses b WHERE b.name IN ('Manglia Annapurna Pure Veg Mess & Tiffin', 'Indori Zaika Home Tiffin & Mess')
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/food-dinner-paneer.jpg');

INSERT INTO business_photos (business_id, storage_key, public_url, caption, sort_order)
SELECT b.id, 'demo/mess-classic.jpg', '/images/verticals/mess.jpg', 'Tiffin Thali & Dining Area', 2
FROM businesses b WHERE b.name IN ('Manglia Annapurna Pure Veg Mess & Tiffin', 'Indori Zaika Home Tiffin & Mess', 'Shree Ganesh Jain & Satvik Bhojanalaya')
  AND NOT EXISTS (SELECT 1 FROM business_photos bp WHERE bp.business_id = b.id AND bp.storage_key = 'demo/mess-classic.jpg');
