CREATE TABLE customer_kyc (
    id BIGINT PRIMARY KEY,
    full_name VARCHAR(120),
    aadhaar_number VARCHAR(12),
    pan_number VARCHAR(10),
    date_of_birth DATE,
    mobile_number VARCHAR(10),
    created_at TIMESTAMP
);
