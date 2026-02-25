const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Manager = require("../models/Manager");
const Customer = require("../models/Customer");

const router = express.Router();

const SalesLead = require("../models/SalesLead");
const ProductLead = require("../models/ProductLead");


// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const { name, username, password, dateOfBirth, mobile } = req.body;

    if (!name || !username || !password)
      return res.status(400).json({ message: "All fields required" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // 🔐 Manager rule: 6 digits starting with 22
    const isManager =
      /^[0-9]{6}$/.test(username) && username.startsWith("22");

    // ================= REGISTER MANAGER =================
    if (isManager) {

      const existingManager = await Manager.findOne({ username });
      if (existingManager)
        return res.status(400).json({ message: "Manager already exists" });

      const manager = new Manager({
        name,
        username,
        password: hashedPassword
      });

      await manager.save();

      return res.status(201).json({
        message: "Manager Registered Successfully",
        role: "MANAGER"
      });
    }

    // ================= REGISTER CUSTOMER =================
    if (!dateOfBirth || !mobile)
      return res.status(400).json({
        message: "Date of Birth and Mobile required"
      });

    const existingCustomer = await Customer.findOne({ username });
    if (existingCustomer)
      return res.status(400).json({ message: "Customer already exists" });

    const customer = new Customer({
      name,
      username,
      password: hashedPassword,
      dateOfBirth,
      mobile
    });

    await customer.save();

    res.status(201).json({
      message: "Customer Registered Successfully",
      role: "CUSTOMER"
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});


// ================= LOGIN =================
// LOGIN
// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    let user = null;
    let role = "";

    // Manager
    user = await Manager.findOne({ username });
    if (user) role = "MANAGER";

    // Customer
    if (!user) {
      user = await Customer.findOne({ username });
      if (user) role = "CUSTOMER";
    }

    // Sales Lead
    if (!user) {
      user = await SalesLead.findOne({ username });
      if (user) role = "SALES_LEAD";
    }

    // Product Lead
    if (!user) {
      user = await ProductLead.findOne({ username });
      if (user) role = "PRODUCT_LEAD";
    }

    if (!user) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }

const token = jwt.sign(
{
  id: user._id,
  username: user.username,
  name: user.name || user.username,   // ✅ FIXED
  email: user.email || user.username, // ✅ SAFE
  role
},
process.env.JWT_SECRET,
{ expiresIn: "1d" }
);
    // ✅ Include the name here
    res.json({ token, role, name: user.name });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;