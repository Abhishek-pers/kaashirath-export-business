-- 🗄️ KAASHIRATH EXPORT BUSINESS - COMPLETE POSTGRESQL DATABASE SCHEMA
-- Version: 1.0
-- Date: August 25, 2025
-- Description: Comprehensive database schema for textile export business operations

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'client', 'supplier', 'employee');
CREATE TYPE contact_status AS ENUM ('pending', 'contacted', 'quoted', 'converted', 'closed', 'lost');
CREATE TYPE quote_status AS ENUM ('pending', 'processing', 'sent', 'accepted', 'rejected', 'expired', 'revised');
CREATE TYPE quote_urgency AS ENUM ('standard', 'urgent', 'expedited');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'manufacturing', 'quality_check', 'packed', 'shipped', 'in_transit', 'delivered', 'cancelled', 'returned');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded', 'partial');
CREATE TYPE payment_method AS ENUM ('bank_transfer', 'letter_of_credit', 'advance_payment', 'cash_on_delivery', 'stripe', 'paypal', 'razorpay');
CREATE TYPE product_category AS ENUM ('textiles', 'garments', 'handlooms', 'fabrics', 'accessories', 'home_textiles', 'industrial_textiles');
CREATE TYPE supplier_status AS ENUM ('active', 'inactive', 'pending_approval', 'suspended', 'blacklisted');
CREATE TYPE shipment_status AS ENUM ('preparing', 'ready_for_dispatch', 'dispatched', 'in_transit', 'customs_clearance', 'delivered', 'delayed', 'damaged');
CREATE TYPE document_type AS ENUM ('invoice', 'proforma_invoice', 'packing_list', 'certificate_of_origin', 'export_license', 'quality_certificate', 'shipping_bill', 'bill_of_lading');

-- ============================================================================
-- 1. USERS & AUTHENTICATION TABLES
-- ============================================================================

-- Users table (clients, admins, suppliers, employees)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'client',
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    phone VARCHAR(50),
    country VARCHAR(100),
    state VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    postal_code VARCHAR(20),
    website VARCHAR(255),
    tax_id VARCHAR(100), -- GST/VAT number
    business_license VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    email_verified_at TIMESTAMP,
    last_login_at TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Password reset tokens
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- User sessions
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) NOT NULL UNIQUE,
    refresh_token VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 2. CONTACT & INQUIRY MANAGEMENT
-- ============================================================================

-- Contact inquiries
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inquiry_id VARCHAR(20) UNIQUE NOT NULL, -- KE-INQ-2025-001
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    company VARCHAR(255),
    country VARCHAR(100),
    state VARCHAR(100),
    city VARCHAR(100),
    product_interest VARCHAR(255),
    product_category product_category,
    message TEXT NOT NULL,
    expected_quantity INTEGER,
    expected_budget DECIMAL(12,2),
    urgency quote_urgency DEFAULT 'standard',
    status contact_status DEFAULT 'pending',
    source VARCHAR(100), -- website, email, phone, referral, exhibition
    assigned_to UUID REFERENCES users(id),
    notes TEXT,
    follow_up_date DATE,
    converted_to_quote_id UUID, -- Will reference quotes table
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Contact follow-up history
CREATE TABLE contact_follow_ups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    follow_up_type VARCHAR(50), -- call, email, meeting, whatsapp
    notes TEXT,
    next_follow_up_date DATE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 3. PRODUCT CATALOG & INVENTORY
-- ============================================================================

-- Product categories and subcategories
CREATE TABLE product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES product_categories(id),
    description TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Main products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category_id UUID REFERENCES product_categories(id),
    description TEXT,
    detailed_description TEXT,
    hsn_code VARCHAR(20), -- Harmonized System Nomenclature
    unit_price DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    min_order_quantity INTEGER NOT NULL DEFAULT 1,
    max_order_quantity INTEGER,
    stock_quantity INTEGER DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0,
    weight_per_unit DECIMAL(8,2), -- in kg
    dimensions_length DECIMAL(8,2), -- in cm
    dimensions_width DECIMAL(8,2),
    dimensions_height DECIMAL(8,2),
    material VARCHAR(255),
    color VARCHAR(100),
    size VARCHAR(100),
    grade VARCHAR(100),
    origin_country VARCHAR(100) DEFAULT 'India',
    manufacturing_location VARCHAR(255),
    lead_time_days INTEGER DEFAULT 30,
    quality_certifications TEXT[], -- Array of certifications
    care_instructions TEXT,
    packaging_details TEXT,
    supplier_id UUID REFERENCES users(id),
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    seo_title VARCHAR(255),
    seo_description TEXT,
    tags TEXT[], -- Array of search tags
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Product images
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255),
    is_primary BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Product specifications (flexible key-value pairs)
CREATE TABLE product_specifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    specification_name VARCHAR(255) NOT NULL,
    specification_value TEXT NOT NULL,
    unit VARCHAR(50),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Product variants (size, color, material combinations)
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    price_adjustment DECIMAL(10,2) DEFAULT 0, -- Price difference from base product
    stock_quantity INTEGER DEFAULT 0,
    weight_adjustment DECIMAL(8,2) DEFAULT 0,
    attributes JSONB, -- Flexible attributes like color, size, material
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 4. SUPPLIER MANAGEMENT
-- ============================================================================

-- Supplier details
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    supplier_code VARCHAR(20) UNIQUE NOT NULL, -- KE-SUP-001
    business_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255) NOT NULL,
    specialization TEXT[], -- Array of specializations
    manufacturing_capacity INTEGER, -- units per month
    quality_rating DECIMAL(3,2), -- Out of 5.00
    delivery_rating DECIMAL(3,2),
    communication_rating DECIMAL(3,2),
    overall_rating DECIMAL(3,2),
    certifications TEXT[], -- ISO, GOTS, OEKO-TEX, etc.
    export_experience_years INTEGER,
    client_references TEXT[],
    bank_details JSONB, -- Account details for payments
    status supplier_status DEFAULT 'pending_approval',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    contract_start_date DATE,
    contract_end_date DATE,
    payment_terms VARCHAR(255), -- "30% advance, 70% on shipment"
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Supplier product catalog
CREATE TABLE supplier_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    supplier_sku VARCHAR(100),
    cost_price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    min_order_quantity INTEGER NOT NULL,
    lead_time_days INTEGER NOT NULL,
    is_available BOOLEAN DEFAULT true,
    last_updated TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 5. QUOTE MANAGEMENT SYSTEM
-- ============================================================================

-- Quote requests and management
CREATE TABLE quotes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_id VARCHAR(20) UNIQUE NOT NULL, -- KE-QUO-2025-001
    contact_id UUID REFERENCES contacts(id),
    client_id UUID REFERENCES users(id),
    client_details JSONB NOT NULL, -- Client information snapshot
    products JSONB NOT NULL, -- Array of products with quantities and specs
    subtotal DECIMAL(12,2) NOT NULL,
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    tax_percentage DECIMAL(5,2) DEFAULT 18, -- GST/VAT
    tax_amount DECIMAL(12,2) NOT NULL,
    shipping_charges DECIMAL(12,2) DEFAULT 0,
    insurance_charges DECIMAL(12,2) DEFAULT 0,
    handling_charges DECIMAL(12,2) DEFAULT 0,
    other_charges DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    validity_days INTEGER DEFAULT 30,
    valid_until DATE,
    payment_terms TEXT,
    delivery_terms TEXT, -- FOB, CIF, EXW, etc.
    delivery_location VARCHAR(255),
    estimated_delivery_days INTEGER,
    special_requirements TEXT,
    internal_notes TEXT,
    urgency quote_urgency DEFAULT 'standard',
    status quote_status DEFAULT 'pending',
    revision_number INTEGER DEFAULT 1,
    parent_quote_id UUID REFERENCES quotes(id), -- For revised quotes
    prepared_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    sent_at TIMESTAMP,
    viewed_at TIMESTAMP,
    responded_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Quote items (detailed breakdown)
CREATE TABLE quote_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_id UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    product_variant_id UUID REFERENCES product_variants(id),
    product_name VARCHAR(255) NOT NULL,
    product_description TEXT,
    sku VARCHAR(100) NOT NULL,
    hsn_code VARCHAR(20),
    quantity INTEGER NOT NULL,
    unit VARCHAR(50) DEFAULT 'pieces',
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    specifications JSONB, -- Custom specifications
    customizations JSONB, -- Special customizations
    delivery_timeline VARCHAR(255),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 6. ORDER MANAGEMENT & FULFILLMENT
-- ============================================================================

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id VARCHAR(20) UNIQUE NOT NULL, -- KE-ORD-2025-001
    quote_id UUID REFERENCES quotes(id),
    client_id UUID NOT NULL REFERENCES users(id),
    client_details JSONB NOT NULL,
    billing_address JSONB NOT NULL,
    shipping_address JSONB NOT NULL,
    products JSONB NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) NOT NULL,
    shipping_charges DECIMAL(12,2) DEFAULT 0,
    insurance_charges DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    exchange_rate DECIMAL(10,4) DEFAULT 1, -- To INR
    amount_in_inr DECIMAL(12,2),
    payment_method payment_method,
    payment_status payment_status DEFAULT 'pending',
    payment_terms TEXT,
    advance_payment_percentage DECIMAL(5,2) DEFAULT 0,
    advance_amount DECIMAL(12,2) DEFAULT 0,
    balance_amount DECIMAL(12,2),
    delivery_terms TEXT, -- Incoterms
    delivery_location VARCHAR(255),
    expected_delivery_date DATE,
    special_instructions TEXT,
    order_status order_status DEFAULT 'pending',
    priority INTEGER DEFAULT 0, -- 0=normal, 1=high, 2=urgent
    assigned_to UUID REFERENCES users(id), -- Order manager
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    confirmed_at TIMESTAMP,
    shipped_at TIMESTAMP,
    delivered_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    internal_notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Order items (detailed breakdown)
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    product_variant_id UUID REFERENCES product_variants(id),
    product_name VARCHAR(255) NOT NULL,
    product_description TEXT,
    sku VARCHAR(100) NOT NULL,
    hsn_code VARCHAR(20),
    quantity INTEGER NOT NULL,
    unit VARCHAR(50) DEFAULT 'pieces',
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    cost_price DECIMAL(10,2), -- For profit calculation
    specifications JSONB,
    customizations JSONB,
    production_status VARCHAR(100), -- pending, in_production, completed
    quality_check_status VARCHAR(100), -- pending, passed, failed
    packed_quantity INTEGER DEFAULT 0,
    shipped_quantity INTEGER DEFAULT 0,
    delivered_quantity INTEGER DEFAULT 0,
    supplier_id UUID REFERENCES suppliers(id),
    supplier_order_id VARCHAR(100),
    expected_completion_date DATE,
    actual_completion_date DATE,
    notes TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 7. SHIPPING & LOGISTICS
-- ============================================================================

-- Shipments tracking
CREATE TABLE shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id VARCHAR(20) UNIQUE NOT NULL, -- KE-SHIP-2025-001
    order_id UUID NOT NULL REFERENCES orders(id),
    tracking_number VARCHAR(255),
    carrier_name VARCHAR(255),
    carrier_service VARCHAR(255),
    shipping_method VARCHAR(100), -- air, sea, road, express
    origin_address JSONB NOT NULL,
    destination_address JSONB NOT NULL,
    estimated_weight DECIMAL(8,2), -- in kg
    actual_weight DECIMAL(8,2),
    dimensions JSONB, -- length, width, height
    number_of_packages INTEGER DEFAULT 1,
    packaging_type VARCHAR(100), -- carton, crate, pallet, etc.
    shipping_cost DECIMAL(10,2),
    insurance_value DECIMAL(12,2),
    declared_value DECIMAL(12,2),
    customs_value DECIMAL(12,2),
    incoterm VARCHAR(10), -- FOB, CIF, EXW, etc.
    port_of_loading VARCHAR(255),
    port_of_discharge VARCHAR(255),
    estimated_dispatch_date DATE,
    actual_dispatch_date DATE,
    estimated_delivery_date DATE,
    actual_delivery_date DATE,
    status shipment_status DEFAULT 'preparing',
    current_location VARCHAR(255),
    last_update_at TIMESTAMP,
    delivered_to VARCHAR(255),
    signature_url VARCHAR(500),
    proof_of_delivery_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Shipment tracking events
CREATE TABLE shipment_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    event_time TIMESTAMP NOT NULL,
    location VARCHAR(255),
    event_description TEXT NOT NULL,
    event_code VARCHAR(50),
    carrier_event_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 8. DOCUMENTS & EXPORT COMPLIANCE
-- ============================================================================

-- Document management
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_number VARCHAR(100) UNIQUE NOT NULL,
    document_type document_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_url VARCHAR(500) NOT NULL,
    file_size INTEGER, -- in bytes
    file_type VARCHAR(50), -- pdf, jpg, png, etc.
    related_entity_type VARCHAR(50), -- order, quote, shipment, etc.
    related_entity_id UUID NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id),
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMP,
    is_official BOOLEAN DEFAULT false,
    version_number INTEGER DEFAULT 1,
    parent_document_id UUID REFERENCES documents(id),
    expires_at TIMESTAMP,
    tags TEXT[],
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Export licenses and certifications
CREATE TABLE export_licenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    license_number VARCHAR(100) UNIQUE NOT NULL,
    license_type VARCHAR(100) NOT NULL, -- IEC, RCMC, etc.
    issuing_authority VARCHAR(255) NOT NULL,
    issued_date DATE NOT NULL,
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    scope TEXT, -- What products/countries covered
    conditions TEXT,
    document_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    renewal_reminder_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 9. PAYMENT & FINANCIAL MANAGEMENT
-- ============================================================================

-- Payment transactions
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id VARCHAR(20) UNIQUE NOT NULL, -- KE-PAY-2025-001
    order_id UUID NOT NULL REFERENCES orders(id),
    invoice_number VARCHAR(100),
    payment_type VARCHAR(50), -- advance, balance, full, partial_refund
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    exchange_rate DECIMAL(10,4) DEFAULT 1,
    amount_in_inr DECIMAL(12,2),
    payment_method payment_method NOT NULL,
    payment_gateway VARCHAR(100), -- stripe, paypal, razorpay, bank
    gateway_transaction_id VARCHAR(255),
    gateway_fee DECIMAL(8,2) DEFAULT 0,
    bank_reference_number VARCHAR(255),
    payment_date DATE,
    due_date DATE,
    status payment_status DEFAULT 'pending',
    failure_reason TEXT,
    processed_by UUID REFERENCES users(id),
    verified_by UUID REFERENCES users(id),
    verification_notes TEXT,
    receipt_url VARCHAR(500),
    bank_details JSONB, -- For bank transfers
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(20) UNIQUE NOT NULL, -- KE-INV-2025-001
    order_id UUID NOT NULL REFERENCES orders(id),
    invoice_type VARCHAR(50) DEFAULT 'commercial', -- commercial, proforma, credit_note, debit_note
    issue_date DATE NOT NULL,
    due_date DATE,
    payment_terms TEXT,
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) NOT NULL,
    shipping_charges DECIMAL(12,2) DEFAULT 0,
    other_charges DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    amount_paid DECIMAL(12,2) DEFAULT 0,
    amount_due DECIMAL(12,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'draft', -- draft, sent, paid, overdue, cancelled
    pdf_url VARCHAR(500),
    sent_at TIMESTAMP,
    paid_at TIMESTAMP,
    notes TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 10. ANALYTICS & REPORTING
-- ============================================================================

-- Website analytics and user behavior
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    user_id UUID REFERENCES users(id),
    session_id UUID,
    page_url VARCHAR(500),
    page_title VARCHAR(255),
    referrer_url VARCHAR(500),
    user_agent TEXT,
    ip_address INET,
    country VARCHAR(100),
    state VARCHAR(100),
    city VARCHAR(100),
    device_type VARCHAR(50), -- desktop, mobile, tablet
    browser VARCHAR(100),
    os VARCHAR(100),
    event_data JSONB,
    duration_seconds INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Business metrics and KPIs
CREATE TABLE business_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(255) NOT NULL,
    metric_value DECIMAL(15,2) NOT NULL,
    metric_unit VARCHAR(50),
    period_type VARCHAR(20), -- daily, weekly, monthly, quarterly, yearly
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    category VARCHAR(100), -- sales, marketing, operations, finance
    subcategory VARCHAR(100),
    metadata JSONB,
    calculated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 11. NOTIFICATIONS & COMMUNICATION
-- ============================================================================

-- System notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID NOT NULL REFERENCES users(id),
    sender_id UUID REFERENCES users(id),
    type VARCHAR(100) NOT NULL, -- email, sms, push, system
    category VARCHAR(100) NOT NULL, -- order_update, payment_reminder, quote_request, etc.
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional context data
    channels VARCHAR(50)[], -- email, sms, push, in_app
    priority INTEGER DEFAULT 0, -- 0=normal, 1=high, 2=urgent
    scheduled_for TIMESTAMP,
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    read_at TIMESTAMP,
    clicked_at TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending', -- pending, sent, delivered, failed
    error_message TEXT,
    template_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Email templates
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_code VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    subject VARCHAR(255) NOT NULL,
    body_html TEXT NOT NULL,
    body_text TEXT,
    variables JSONB, -- Available template variables
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 12. SYSTEM CONFIGURATION & SETTINGS
-- ============================================================================

-- System settings
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    setting_type VARCHAR(50) DEFAULT 'string', -- string, number, boolean, json
    category VARCHAR(100),
    description TEXT,
    is_public BOOLEAN DEFAULT false, -- Can be accessed by frontend
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Audit log for all important actions
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Contact indexes
CREATE INDEX idx_contacts_inquiry_id ON contacts(inquiry_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contacts_assigned_to ON contacts(assigned_to);
CREATE INDEX idx_contacts_created_at ON contacts(created_at);

-- Product indexes
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_supplier_id ON products(supplier_id);
CREATE INDEX idx_products_hsn_code ON products(hsn_code);

-- Quote indexes
CREATE INDEX idx_quotes_quote_id ON quotes(quote_id);
CREATE INDEX idx_quotes_client_id ON quotes(client_id);
CREATE INDEX idx_quotes_status ON quotes(status);
CREATE INDEX idx_quotes_created_at ON quotes(created_at);

-- Order indexes
CREATE INDEX idx_orders_order_id ON orders(order_id);
CREATE INDEX idx_orders_client_id ON orders(client_id);
CREATE INDEX idx_orders_status ON orders(order_status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Payment indexes
CREATE INDEX idx_payments_payment_id ON payments(payment_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);

-- Analytics indexes
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);

-- Notification indexes
CREATE INDEX idx_notifications_recipient_id ON notifications(recipient_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Active products with category information
CREATE VIEW active_products_view AS
SELECT 
    p.*,
    pc.name as category_name,
    s.business_name as supplier_name,
    s.overall_rating as supplier_rating
FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.id
LEFT JOIN suppliers s ON p.supplier_id = s.user_id
WHERE p.is_active = true;

-- Order summary view
CREATE VIEW order_summary_view AS
SELECT 
    o.id,
    o.order_id,
    o.client_id,
    u.name as client_name,
    u.company as client_company,
    o.total_amount,
    o.currency,
    o.order_status,
    o.payment_status,
    o.created_at,
    o.expected_delivery_date,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN users u ON o.client_id = u.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, u.name, u.company;

-- Pending quotes view
CREATE VIEW pending_quotes_view AS
SELECT 
    q.*,
    u.name as client_name,
    u.email as client_email,
    u.company as client_company
FROM quotes q
LEFT JOIN users u ON q.client_id = u.id
WHERE q.status = 'pending' OR q.status = 'processing';

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON quotes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate next sequence number
CREATE OR REPLACE FUNCTION get_next_sequence(prefix TEXT, sequence_type TEXT)
RETURNS TEXT AS $$
DECLARE
    next_num INTEGER;
    year_part TEXT;
    sequence_key TEXT;
BEGIN
    year_part := EXTRACT(YEAR FROM NOW())::TEXT;
    sequence_key := prefix || '-' || sequence_type || '-' || year_part;
    
    -- Get or create next sequence number
    INSERT INTO system_settings (setting_key, setting_value, setting_type)
    VALUES (sequence_key, '1', 'number')
    ON CONFLICT (setting_key) 
    DO UPDATE SET 
        setting_value = (system_settings.setting_value::INTEGER + 1)::TEXT,
        updated_at = NOW();
    
    -- Get the current value
    SELECT setting_value::INTEGER INTO next_num 
    FROM system_settings 
    WHERE setting_key = sequence_key;
    
    -- Return formatted sequence
    RETURN prefix || '-' || sequence_type || '-' || year_part || '-' || LPAD(next_num::TEXT, 3, '0');
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- INITIAL DATA SETUP
-- ============================================================================

-- Insert default admin user (password: admin123)
INSERT INTO users (id, email, password_hash, role, name, company, is_active, is_verified, email_verified_at)
VALUES (
    uuid_generate_v4(),
    'admin@kaashirath.com',
    '$2b$12$PRMoTF8a5wNf.lPz49axVednm1LQlJRPi7wy6eqeGeNZ9M1t0bD2y',
    'admin',
    'Kaashirath Admin',
    'Kaashirath Exports',
    true,
    true,
    NOW()
);

-- Insert product categories
INSERT INTO product_categories (id, name, description, is_active) VALUES
(uuid_generate_v4(), 'Textiles', 'Traditional and modern textile products', true),
(uuid_generate_v4(), 'Garments', 'Ready-made clothing and apparel', true),
(uuid_generate_v4(), 'Handlooms', 'Traditional handwoven products', true),
(uuid_generate_v4(), 'Home Textiles', 'Bedding, curtains, and home decor fabrics', true),
(uuid_generate_v4(), 'Industrial Textiles', 'Technical and industrial fabric applications', true);

-- Insert system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, category, description) VALUES
('company_name', 'Kaashirath Exports', 'string', 'company', 'Company name'),
('company_email', 'admin@kaashirath.com', 'string', 'company', 'Primary company email'),
('company_phone', '+91-XXXXXXXXXX', 'string', 'company', 'Company phone number'),
('default_currency', 'USD', 'string', 'finance', 'Default currency for quotes and orders'),
('tax_rate', '18', 'number', 'finance', 'Default tax rate percentage'),
('quote_validity_days', '30', 'number', 'sales', 'Default quote validity in days'),
('min_order_value', '1000', 'number', 'sales', 'Minimum order value in USD');

-- Insert email templates
INSERT INTO email_templates (template_code, name, subject, body_html, category, is_active, created_by) VALUES
('contact_confirmation', 'Contact Form Confirmation', 'Thank you for contacting Kaashirath Exports', 
'<h2>Thank you for your inquiry!</h2><p>Dear {{name}},</p><p>We have received your inquiry (ID: {{inquiry_id}}) and will contact you within 24 hours.</p>', 
'contact', true, (SELECT id FROM users WHERE email = 'admin@kaashirath.com' LIMIT 1)),

('quote_sent', 'Quote Sent', 'Your quote from Kaashirath Exports - {{quote_id}}',
'<h2>Your Quote is Ready</h2><p>Dear {{client_name}},</p><p>Please find your quote ({{quote_id}}) attached. Valid until {{valid_until}}.</p>',
'sales', true, (SELECT id FROM users WHERE email = 'admin@kaashirath.com' LIMIT 1)),

('order_confirmation', 'Order Confirmation', 'Order Confirmed - {{order_id}}',
'<h2>Order Confirmation</h2><p>Dear {{client_name}},</p><p>Your order {{order_id}} has been confirmed. Expected delivery: {{expected_delivery}}.</p>',
'orders', true, (SELECT id FROM users WHERE email = 'admin@kaashirath.com' LIMIT 1));

-- ============================================================================
-- GRANT PERMISSIONS (for application user)
-- ============================================================================

-- Create application user (replace with your actual app user)
-- CREATE USER kaashirath_app WITH PASSWORD 'secure_app_password';

-- Grant permissions to application user
-- GRANT CONNECT ON DATABASE kaashirath_db TO kaashirath_app;
-- GRANT USAGE ON SCHEMA public TO kaashirath_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO kaashirath_app;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO kaashirath_app;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO kaashirath_app;

-- ============================================================================
-- DATABASE SCHEMA COMPLETE
-- ============================================================================

-- This schema supports:
-- ✅ User management (clients, admins, suppliers)
-- ✅ Contact and inquiry management
-- ✅ Comprehensive product catalog
-- ✅ Supplier relationship management
-- ✅ Quote generation and management
-- ✅ Order processing and fulfillment
-- ✅ Shipping and logistics tracking
-- ✅ Document management and compliance
-- ✅ Payment processing and invoicing
-- ✅ Analytics and reporting
-- ✅ Notification system
-- ✅ Audit logging and system settings

COMMENT ON DATABASE kaashirath_db IS 'Kaashirath Export Business - Complete PostgreSQL Database Schema v1.0';
