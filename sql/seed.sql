INSERT INTO assets (code, name) VALUES ('GOLD', 'Gold Coins');

INSERT INTO wallets (owner_type, owner_id, asset_code, balance) VALUES
('SYSTEM', 'TREASURY', 'GOLD', 100000),
('SYSTEM', 'REVENUE', 'GOLD', 0),
('USER', 'user1', 'GOLD', 100),
('USER', 'user2', 'GOLD', 50);