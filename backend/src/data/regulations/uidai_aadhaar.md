# UIDAI Aadhaar Act & Regulations

## UIDAI-STORE-001: Restriction on Storing Aadhaar Number
Entities are discouraged from storing the full Aadhaar number in their
systems. Where storage is unavoidable, it must be stored only in encrypted
form within a secured system, in a separate "Aadhaar Data Vault," with
access restricted through tokenization.
Keywords: aadhaar number storage, aadhaar data vault, tokenization, aadhaar reference number

## UIDAI-MASK-001: Masked Aadhaar
Wherever Aadhaar is displayed or printed, only the masked form showing the
last four digits should be used.
Keywords: masked aadhaar, display, last four digits, UI, printout

## UIDAI-CONSENT-001: Consent for Aadhaar-based Authentication
Explicit, informed consent must be obtained from the Aadhaar number holder
before performing Aadhaar-based authentication or e-KYC.
Keywords: aadhaar consent, e-kyc, authentication consent

## UIDAI-PURPOSE-001: Purpose Limitation for Aadhaar Data
Aadhaar number and related data collected for authentication must not be
used, shared, or stored for any purpose other than the one for which consent
was obtained.
Keywords: aadhaar purpose limitation, data sharing restriction

## UIDAI-VAULT-001: Aadhaar Data Vault Requirement
Entities storing Aadhaar numbers for any purpose must implement a separate,
access-controlled Aadhaar Data Vault, logically and physically isolated from
other data stores, referenced elsewhere in the system only via a randomly
generated Reference Key.
Keywords: data vault, reference key, isolated storage, aadhaar architecture
