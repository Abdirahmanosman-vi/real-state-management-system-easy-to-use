USE real_estate_system;
SET FOREIGN_KEY_CHECKS=0;

-- Owners
INSERT INTO owners (full_name,email,phone,address,status,owner_rating_avg,owner_rating_count) VALUES
('Ahmed Ali','ahmed.ali@owners.com','+252 61 1111111','Hodan, Mogadishu','active',4.20,10),
('Hawa Yusuf','hawa.yusuf@owners.com','+252 61 2222222','Wadajir, Mogadishu','active',4.50,8);

-- Tenants
INSERT INTO tenants (full_name,email,phone,address,status) VALUES
('Ayaan Renter','ayaan.renter@renters.com','+252 61 3333333','Mogadishu, Somalia','active');

-- Users
INSERT INTO users (full_name,email,password_hash,role,owner_id,tenant_id) VALUES
('System Administrator','admin@realestate.com','$2b$10$/sPcRatfhJ9F9zs98UfNsevF1URcbzh4Q6laZLtlPl9VqlXAczzWS','admin',NULL,NULL),
('Ahmed Ali','ahmed.ali@owners.com','$2b$10$/sPcRatfhJ9F9zs98UfNsevF1URcbzh4Q6laZLtlPl9VqlXAczzWS','owner',1,NULL),
('Hawa Yusuf','hawa.yusuf@owners.com','$2b$10$/sPcRatfhJ9F9zs98UfNsevF1URcbzh4Q6laZLtlPl9VqlXAczzWS','owner',2,NULL),
('Ayaan Renter','ayaan.renter@renters.com','$2b$10$/sPcRatfhJ9F9zs98UfNsevF1URcbzh4Q6laZLtlPl9VqlXAczzWS','renter',NULL,1);

-- Properties
INSERT INTO properties (title,type,location,price,status,owner_id,description,image_path) VALUES
('Modern 3BR House','House','Hodan, Mogadishu',1200.00,'Available',1,'Spacious family house with parking and garden.','/uploads/properties/sample1.jpg'),
('City Apartment 2BR','Apartment','Wadajir, Mogadishu',800.00,'Available',2,'Apartment near main road, water included.','/uploads/properties/sample2.jpg'),
('Luxury Villa 5BR','House','Shibis, Mogadishu',2500.00,'Available',1,'Premium villa with security and backup power.','/uploads/properties/sample3.jpg'),
('Budget Apartment Studio','Apartment','Howlwadaag, Mogadishu',450.00,'Available',2,'Affordable studio, ideal for students.','/uploads/properties/sample4.jpg'),
('Family House 4BR','House','Dharkenley, Mogadishu',1400.00,'Available',1,'Quiet neighborhood, close to services.','/uploads/properties/sample5.jpg');

-- Deals
INSERT INTO deals (property_id,original_price,deal_price,deal_type,status,start_date,end_date) VALUES
(1,1200.00,990.00,'Rent','Active',CURDATE(),DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
(2,800.00,700.00,'Rent','Active',CURDATE(),DATE_ADD(CURDATE(), INTERVAL 20 DAY)),
(3,2500.00,2200.00,'Sell','Active',CURDATE(),DATE_ADD(CURDATE(), INTERVAL 45 DAY));

-- Reports (seed revenue)
INSERT INTO reports (owner_id,property_id,deal_id,amount,category,created_at) VALUES
(1,1,1,990.00,'deal',NOW()),
(2,2,2,700.00,'deal',NOW());

-- Activities
INSERT INTO activities (actor_user_id,actor_role,action,entity_type,entity_id,meta,created_at) VALUES
(1,'admin','seed','system',NULL,JSON_OBJECT('note','Initial seed'),NOW()),
(2,'owner','property_create','property',1,JSON_OBJECT('owner_id',1),NOW()),
(3,'owner','property_create','property',2,JSON_OBJECT('owner_id',2),NOW());

SET FOREIGN_KEY_CHECKS=1;
