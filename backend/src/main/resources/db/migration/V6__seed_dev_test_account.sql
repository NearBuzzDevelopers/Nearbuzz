-- ==============================================================================
-- NearBuzz - V6 Dev/QA Test Vendor Account
-- Purpose: Ensure test@gmail.com exists cleanly for inspecting first-time
--          vendor registration and onboarding across all 6 business categories.
-- ==============================================================================

INSERT INTO users (email, name, role, status)
VALUES ('test@gmail.com', 'Test Vendor', 'VENDOR', 'ACTIVE')
ON CONFLICT (email) DO NOTHING;
