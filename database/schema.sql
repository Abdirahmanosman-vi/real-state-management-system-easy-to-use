CREATE DATABASE IF NOT EXISTS real_estate_system;
USE real_estate_system;

SET FOREIGN_KEY_CHECKS=0;

DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS deals;
DROP TABLE IF EXISTS tenant_properties;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS owners;

CREATE TABLE owners (
  id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(50) DEFAULT '',
  address VARCHAR(255) DEFAULT '',
  status VARCHAR(30) DEFAULT 'active',
  owner_rating_avg DECIMAL(3,2) DEFAULT 0,
  owner_rating_count INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tenants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(50) DEFAULT '',
  address VARCHAR(255) DEFAULT '',
  status VARCHAR(30) DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','owner','renter') NOT NULL,
  owner_id INT NULL,
  tenant_id INT NULL,
  profile_image VARCHAR(255) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE SET NULL,
  INDEX idx_users_role(role)
);

CREATE TABLE properties (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  type ENUM('House','Apartment') NOT NULL,
  location VARCHAR(180) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  status ENUM('Available','Pending','Rented','Sold','Maintenance') NOT NULL DEFAULT 'Available',
  owner_id INT NOT NULL,
  description TEXT,
  image_path VARCHAR(255) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE,
  INDEX idx_properties_owner(owner_id),
  INDEX idx_properties_status(status)
);

CREATE TABLE tenant_properties (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tenant_id INT NOT NULL,
  property_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  status ENUM('active','ended') NOT NULL DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  INDEX idx_tp_tenant(tenant_id),
  INDEX idx_tp_property(property_id)
);

CREATE TABLE deals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  property_id INT NOT NULL,
  original_price DECIMAL(12,2) NOT NULL,
  deal_price DECIMAL(12,2) NOT NULL,
  deal_type ENUM('Rent','Sell') NOT NULL,
  status ENUM('Active','Pending','Completed','Expired') NOT NULL DEFAULT 'Active',
  start_date DATE NOT NULL,
  end_date DATE NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  INDEX idx_deals_property(property_id),
  INDEX idx_deals_status(status)
);

CREATE TABLE reports (
  id INT PRIMARY KEY AUTO_INCREMENT,
  owner_id INT NOT NULL,
  property_id INT NULL,
  deal_id INT NULL,
  amount DECIMAL(12,2) NOT NULL,
  category VARCHAR(40) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE SET NULL
);

CREATE TABLE complaints (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tenant_id INT NOT NULL,
  owner_id INT NOT NULL,
  property_id INT NULL,
  status ENUM('Open','In Progress','Resolved','Closed') NOT NULL DEFAULT 'Open',
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  INDEX idx_complaints_owner(owner_id),
  INDEX idx_complaints_tenant(tenant_id)
);

CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tenant_id INT NOT NULL,
  owner_id INT NOT NULL,
  rating INT NOT NULL,
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE
);

CREATE TABLE activities (
  id INT PRIMARY KEY AUTO_INCREMENT,
  actor_user_id INT NOT NULL,
  actor_role VARCHAR(20) NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id INT NULL,
  meta JSON NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activities_actor(actor_user_id)
);

SET FOREIGN_KEY_CHECKS=1;
