const express = require("express");
const bcrypt = require("bcryptjs");

const SalesLead = require("../models/SalesLead");
const ProductLead = require("../models/ProductLead");
const { verifyToken, verifyRole } = require("../middleware/authMiddleware");

const router = express.Router();

// ================= CREATE LEAD =================
router.post(
  "/create-lead",
  verifyToken,
  verifyRole("MANAGER"), // Only Managers can create leads
  async (req, res) => {
    try {
      const { username, password } = req.body;

      // ===== VALIDATIONS =====
      const regex = /^[0-9]{6}$/;
      if (!regex.test(username)) {
        return res.status(400).json({
          message: "Username must be exactly 6 digits"
        });
      }

      if (!password || !password.trim()) {
        return res.status(400).json({ message: "Password is required" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // ===== LEAD CREATION LOGIC =====
      if (username.startsWith("21")) {
        // Sales Lead
        const existing = await SalesLead.findOne({ username });
        if (existing) {
          return res.status(400).json({ message: "Sales Lead already exists" });
        }

        const salesLead = new SalesLead({
          username,
          password: hashedPassword,
          createdBy: req.user.id
        });

        await salesLead.save();

        return res.status(201).json({ message: "Sales Lead created successfully" });

      } else if (username.startsWith("24")) {
        // Product Lead
        const existing = await ProductLead.findOne({ username });
        if (existing) {
          return res.status(400).json({ message: "Product Lead already exists" });
        }

        const productLead = new ProductLead({
          username,
          password: hashedPassword,
          createdBy: req.user.id
        });

        await productLead.save();

        return res.status(201).json({ message: "Product Lead created successfully" });

      } else {
        return res.status(400).json({
          message: "Username must start with 21 (Sales) or 24 (Product)"
        });
      }

    } catch (err) {
      console.error("CREATE LEAD ERROR:", err);
      return res.status(500).json({ message: "Server Error" });
    }
  }
);

module.exports = router;