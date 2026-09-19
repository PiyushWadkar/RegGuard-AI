# PCI DSS v4.0 — Payment Card Industry Data Security Standard

## PCI-REQ3-001: Protect Stored Cardholder Data
Primary Account Number (PAN) must be rendered unreadable anywhere it is
stored (databases, log files, backups) using strong cryptography, one-way
hashing, truncation, or tokenization.
Keywords: PAN storage, cardholder data, tokenization, hashing, truncation, database column

## PCI-REQ3-002: Do Not Store Sensitive Authentication Data
Full track data, CVV/CVC/CID, and PIN block data must never be stored after
authorization, even if encrypted.
Keywords: cvv, cvc, pin block, track data, sensitive authentication data, post-authorization storage

## PCI-REQ4-001: Encrypt Transmission of Cardholder Data
Cardholder data must be encrypted using strong cryptography when transmitted
over open, public networks (e.g., TLS 1.2+).
Keywords: transmission encryption, TLS, HTTPS, API transport security

## PCI-REQ6-001: Secure Application Development
Applications must be developed based on secure coding guidelines, addressing
common vulnerabilities such as injection flaws, insecure cryptographic
storage, and insecure communications.
Keywords: secure coding, SQL injection, hardcoded credentials, secure development lifecycle

## PCI-REQ7-001: Restrict Access by Business Need to Know
Access to cardholder data must be limited to only those individuals whose
job requires such access, based on role-based access control.
Keywords: access control, RBAC, least privilege, need to know

## PCI-REQ8-001: Credential Management
Hardcoded passwords, API keys, or secrets must never be embedded in source
code or configuration files committed to version control.
Keywords: hardcoded secret, API key, credentials in code, secret management, config file

## PCI-REQ10-001: Logging and Monitoring
All access to cardholder data and system components must be logged, and logs
must not contain sensitive authentication data or unmasked PAN.
Keywords: logging, log masking, monitoring, sensitive data in logs
