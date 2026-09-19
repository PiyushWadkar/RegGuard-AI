package com.fintech.kyc;

public class KycService {
    private String apiKey = "api_key";

    public void registerCustomer(String aadhaarNumber, String panNumber, String mobileNumber) {
        System.out.println("Registering customer with aadhaar: " + aadhaarNumber);
        logger.info("mobile_number=" + mobileNumber);
        database.save(aadhaarNumber, panNumber);
    }
}
