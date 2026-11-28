-- ============================================================================
-- MCP Hub Market-Farmer Linkage Platform - PostgreSQL Database Schema
-- Architecture: Multi-tenant, Role-Based Access (Farmer, Buyer, Admin)
-- APMC Mandi Escrow & Produce Trade Settlement
-- ============================================================================

-- Create Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom Enum Types
DO $$ BEGIN
    CREATE TYPE user_role_type AS ENUM ('farmer', 'buyer', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE crop_grade_type AS ENUM ('Grade A', 'Grade B', 'Grade C');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE offer_status_type AS ENUM ('pending', 'accepted', 'rejected', 'countered');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE escrow_status_type AS ENUM (
        'Escrow Deposited',
        'Dispatched',
        'Quality Inspected',
        'Payment Released to Farmer'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    role user_role_type NOT NULL DEFAULT 'farmer',
    is_verified BOOLEAN DEFAULT FALSE,
    avatar_url TEXT,
    preferred_language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Farmer Profiles Table
CREATE TABLE IF NOT EXISTS farmer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farm_name VARCHAR(200),
    village VARCHAR(100),
    taluka VARCHAR(100),
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) DEFAULT 'Maharashtra',
    pin_code VARCHAR(10),
    total_acreage NUMERIC(8, 2),
    primary_crops TEXT[] DEFAULT '{}',
    kisan_credit_card_no VARCHAR(50),
    bank_account_number VARCHAR(50),
    bank_ifsc VARCHAR(20),
    bank_name VARCHAR(100),
    apmc_passbook_number VARCHAR(50),
    trust_score NUMERIC(3, 1) DEFAULT 4.8,
    completed_trades_count INT DEFAULT 0,
    organic_certified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Buyer Profiles Table
CREATE TABLE IF NOT EXISTS buyer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(200) NOT NULL,
    business_type VARCHAR(100), -- Aggregator, Exporter, Processor, Retail Chain
    apmc_license_number VARCHAR(100) NOT NULL,
    gst_number VARCHAR(50),
    pan_number VARCHAR(20),
    address TEXT,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) DEFAULT 'Maharashtra',
    preferred_commodities TEXT[] DEFAULT '{}',
    escrow_balance NUMERIC(12, 2) DEFAULT 0.00,
    procurement_radius_km INT DEFAULT 100,
    verification_status VARCHAR(50) DEFAULT 'verified',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Crop Listings Table
CREATE TABLE IF NOT EXISTS crop_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    crop_type VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    quantity NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(20) DEFAULT 'kg',
    price_per_kg NUMERIC(10, 2) NOT NULL,
    grade crop_grade_type DEFAULT 'Grade A',
    is_organic BOOLEAN DEFAULT FALSE,
    harvest_date DATE,
    shelf_life_days INT,
    apmc_mandi_benchmark NUMERIC(10, 2),
    location_district VARCHAR(100) NOT NULL,
    images TEXT[] DEFAULT '{}',
    description TEXT,
    moisture_content_pct NUMERIC(5, 2),
    is_active BOOLEAN DEFAULT TRUE,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Market Mandi Spot Prices Table (AGMARKNET & data.gov.in Government API Integrated)
CREATE TABLE IF NOT EXISTS market_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commodity VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    mandi_name VARCHAR(150) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) DEFAULT 'Maharashtra',
    min_price NUMERIC(10, 2) NOT NULL,
    max_price NUMERIC(10, 2) NOT NULL,
    modal_price NUMERIC(10, 2) NOT NULL,
    min_price_quintal NUMERIC(10, 2),
    max_price_quintal NUMERIC(10, 2),
    modal_price_quintal NUMERIC(10, 2),
    grade_a_price NUMERIC(10, 2),
    grade_b_price NUMERIC(10, 2),
    grade_c_price NUMERIC(10, 2),
    arrivals_tonnes NUMERIC(10, 2),
    price_change_pct NUMERIC(5, 2) DEFAULT 0.00,
    price_trend VARCHAR(20) DEFAULT 'up',
    data_source VARCHAR(150) DEFAULT 'AGMARKNET / data.gov.in (Govt of India)',
    is_live_synced BOOLEAN DEFAULT TRUE,
    date_recorded DATE DEFAULT CURRENT_DATE,
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Offers & Bids Table
CREATE TABLE IF NOT EXISTS offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES crop_listings(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    crop_title VARCHAR(200) NOT NULL,
    offer_price_per_kg NUMERIC(10, 2) NOT NULL,
    original_price_per_kg NUMERIC(10, 2) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(20) DEFAULT 'kg',
    total_amount NUMERIC(12, 2) NOT NULL,
    delivery_date DATE,
    delivery_preference VARCHAR(150),
    status offer_status_type DEFAULT 'pending',
    counter_price NUMERIC(10, 2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Orders & Escrow Trade Settlements Table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    offer_id UUID REFERENCES offers(id),
    listing_id UUID REFERENCES crop_listings(id),
    buyer_id UUID NOT NULL REFERENCES users(id),
    farmer_id UUID NOT NULL REFERENCES users(id),
    crop_title VARCHAR(200) NOT NULL,
    crop_type VARCHAR(100),
    quantity NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(20) DEFAULT 'kg',
    price_per_kg NUMERIC(10, 2) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    apmc_cess_fee NUMERIC(10, 2) DEFAULT 0.00,
    escrow_status escrow_status_type DEFAULT 'Escrow Deposited',
    pickup_date DATE,
    pickup_location TEXT,
    apmc_hub VARCHAR(150) NOT NULL,
    gate_pass_qr VARCHAR(255),
    quality_cert_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Escrow Ledger Transactions Table
CREATE TABLE IF NOT EXISTS escrow_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES users(id),
    farmer_id UUID NOT NULL REFERENCES users(id),
    amount NUMERIC(12, 2) NOT NULL,
    apmc_cess_pct NUMERIC(4, 2) DEFAULT 0.50,
    farmer_payout_amount NUMERIC(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'held_in_escrow', -- 'held_in_escrow', 'released_to_farmer', 'refunded'
    bank_ref_no VARCHAR(100),
    escrow_account_id VARCHAR(100) DEFAULT 'APMC-ESCROW-MAH-01',
    released_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Direct Negotiation Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id VARCHAR(100) NOT NULL,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_name VARCHAR(150) NOT NULL,
    sender_role user_role_type NOT NULL,
    text TEXT NOT NULL,
    is_offer_card BOOLEAN DEFAULT FALSE,
    offer_data JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    subtitle TEXT,
    type VARCHAR(50) DEFAULT 'system', -- 'offer', 'order', 'price', 'system'
    read BOOLEAN DEFAULT FALSE,
    action_screen VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for high-performance lookup & analytics
CREATE INDEX IF NOT EXISTS idx_crop_listings_active ON crop_listings(is_active, crop_type, location_district);
CREATE INDEX IF NOT EXISTS idx_crop_listings_farmer ON crop_listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer ON offers(buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_farmer ON offers(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_escrow_status ON orders(escrow_status);
CREATE INDEX IF NOT EXISTS idx_market_prices_commodity ON market_prices(commodity, mandi_name, date_recorded);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, read);
