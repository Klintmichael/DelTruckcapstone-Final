-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL, -- In production, use Supabase Auth instead
  email TEXT,
  full_name TEXT,
  fathers_name TEXT, -- Father's name for employee bio data
  role TEXT NOT NULL CHECK (role IN ('admin', 'Staff', 'Driver', 'Helper')),
  gender TEXT,
  birthday DATE,
  phone TEXT,
  address TEXT,
  religion TEXT,
  marital_status TEXT,
  nationality TEXT,
  education TEXT,
  experience TEXT,
  bio TEXT,
  picture TEXT, -- Base64 or URL
  driver_license_front TEXT, -- Base64 or URL
  driver_license_back TEXT, -- Base64 or URL
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  driver_name TEXT,
  helper_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
  qr_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Deliveries table
CREATE TABLE IF NOT EXISTS deliveries (
  id TEXT PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  driver_name TEXT,
  helper_name TEXT,
  proof_of_delivery TEXT, -- Base64 image
  submitted_by TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE,
  verified_at TIMESTAMP WITH TIME ZONE,
  verification_notes TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pending verifications table
CREATE TABLE IF NOT EXISTS pending_verifications (
  id TEXT PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  driver_name TEXT,
  helper_name TEXT,
  proof_of_delivery TEXT, -- Base64 image
  submitted_by TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
  recipient_role TEXT,
  recipient_name TEXT,
  recipient_username TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contact info table (single row)
CREATE TABLE IF NOT EXISTS contact_info (
  id TEXT PRIMARY KEY DEFAULT 'main',
  phone TEXT,
  email TEXT,
  website TEXT,
  facebook TEXT,
  instagram TEXT,
  twitter TEXT,
  address TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_order_id ON deliveries(order_id);
CREATE INDEX IF NOT EXISTS idx_pending_verifications_status ON pending_verifications(status);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_username, recipient_role);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at BEFORE UPDATE ON deliveries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pending_verifications_updated_at BEFORE UPDATE ON pending_verifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contact_info_updated_at BEFORE UPDATE ON contact_info
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default users (you can remove this after initial setup)
-- Passwords are hashed using bcrypt: admin123, staff123, driver123, helper123
INSERT INTO users (username, password, email, full_name, role, gender, birthday, phone, address, bio, status)
VALUES
  ('admin', '$2b$10$PWEiA.vij.exuhI4qgtni.Ogc0RhfMd0MhVTEctQYQExJ7cR4FkJu', 'admin@shirleystrucking.com', 'System Administrator', 'admin', 'Male', '1990-01-01', '+1-555-0100', '123 Admin St, City, State', 'Experienced system administrator overseeing operations.', 'active'),
  ('staff', '$2b$10$mQ9XcOvaGfxZXzqcPfL.Hu9/UeRB3D11EPkyrFkwjzfmPNMGcWkO2', 'staff@shirleystrucking.com', 'Staff Member', 'Staff', 'Female', '1985-05-15', '+1-555-0200', '456 Staff Ave, City, State', 'Dedicated staff member handling customer service and logistics.', 'active'),
  ('driver', '$2b$10$uJhlubfkaW97xi1IcQgmCuWk2mG7zr7G/ZAfBE4fA84ipeA1Js51m', 'driver@shirleystrucking.com', 'Delivery Driver', 'Driver', 'Male', '1980-10-20', '+1-555-0300', '789 Driver Rd, City, State', 'Reliable delivery driver with years of experience in safe transportation.', 'active'),
  ('helper', '$2b$10$H/CgWD3Nk8nt2XdcgOvHPu4XXSrn/QO6vBY/1JUJNMVSvTq/qsYdq', 'helper@shirleystrucking.com', 'Driver''s Helper', 'Helper', 'Female', '1995-03-10', '+1-555-0400', '101 Helper Ln, City, State', 'Energetic helper assisting with deliveries and customer interactions.', 'active')
ON CONFLICT (username) DO NOTHING;

-- Insert default contact info
INSERT INTO contact_info (id, phone, email, website, facebook, instagram, twitter, address)
VALUES ('main', '', '', '', '', '', '', '')
ON CONFLICT (id) DO NOTHING;

-- Enable Row Level Security (RLS) - For now, we'll disable it for simplicity
-- In production, you should enable RLS and create proper policies
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries DISABLE ROW LEVEL SECURITY;
ALTER TABLE pending_verifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE contact_info DISABLE ROW LEVEL SECURITY;

