# RBI Guidelines — Storage of Payment System Data & Digital Lending

## RBI-DATA-001: Localization of Payment Data
All payment system data must be stored only in systems located within India.
Applies to: database schemas, cloud storage configuration, data residency.
Keywords: payment data, card data, transaction data, storage location, data residency, cloud region

## RBI-DATA-002: Encryption of Sensitive Payment Data
Card numbers (PAN - Primary Account Number), CVV, and PIN data must be encrypted
using strong cryptographic algorithms both at rest and in transit. CVV must never
be stored after transaction authorization, even in encrypted form.
Keywords: card number, cvv, pin, encryption, at rest, in transit, cryptography, plaintext storage

## RBI-DATA-003: Masking of Card Numbers
Card numbers displayed in logs, receipts, or UI must be masked, showing only the
first six and last four digits at most.
Keywords: card number display, logging, masking, truncation, receipt, UI display

## RBI-AUTH-001: Multi-Factor Authentication for Digital Payments
Digital payment transactions above threshold limits require multi-factor
authentication combining at least two independent factors.
Keywords: authentication, MFA, OTP, transaction authorization, login

## RBI-LOAN-001: Digital Lending Data Minimization
Digital lending apps must collect only data necessary for the specific loan
product and must not access phone contacts, media files, or call logs.
Keywords: digital lending, data minimization, permissions, contacts access, KYC data

## RBI-AUDIT-001: Audit Trail Requirements
Systems handling financial transactions must maintain tamper-evident audit
logs of all data access and modification events for a minimum retention period.
Keywords: audit log, audit trail, access logging, tamper-evident, retention period
