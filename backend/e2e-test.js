const express = require("express");
const app = express();

const aadhaar = "123456789012";
const apiKey = "sk-test-secret-123";

app.get("/user", (req, res) => {
  console.log("Aadhaar:", aadhaar);
  res.json({ aadhaar });
});
