require("dotenv").config();
const mongoose = require("mongoose");
const Payment = require("./models/Payment");

await mongoose.connect(process.env.MONGO_URI);

const payments = await Payment.find();

console.log(payments);

await mongoose.disconnect();