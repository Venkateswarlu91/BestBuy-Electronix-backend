const express = require("express");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");

const SalesLead = require("../models/SalesLead");
const ProductLead = require("../models/ProductLead");

const { verifyToken, verifyRole } = require("../middleware/authMiddleware");

const router = express.Router();

// ================= EMAIL TRANSPORTER =================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ================= CREATE LEAD =================
router.post(
  "/create-lead",
  verifyToken,
  verifyRole("MANAGER"),
  async (req, res) => {
    try {
      const { username, password, email } = req.body;

      // ===== VALIDATIONS =====
      const regex = /^[0-9]{6}$/;

      if (!regex.test(username)) {
        return res.status(400).json({
          message: "Username must be exactly 6 digits"
        });
      }

      if (!username.startsWith("21") && !username.startsWith("24")) {
        return res.status(400).json({
          message: "Username must start with 21 (Sales) or 24 (Product)"
        });
      }

      if (!password || !password.trim()) {
        return res.status(400).json({ message: "Password is required" });
      }

      if (!email || !email.trim()) {
        return res.status(400).json({ message: "Email is required" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      let newLead;
      let roleMessage = "";

      // ===== ROLE LOGIC =====
      if (username.startsWith("21")) {
        const existing = await SalesLead.findOne({ username });
        if (existing) {
          return res.status(400).json({ message: "Sales Lead already exists" });
        }

        newLead = new SalesLead({
          username,
          password: hashedPassword,
          email,
          createdBy: req.user.id
        });

        roleMessage = "Sales Lead";

      } else {
        const existing = await ProductLead.findOne({ username });
        if (existing) {
          return res.status(400).json({ message: "Product Lead already exists" });
        }

        newLead = new ProductLead({
          username,
          password: hashedPassword,
          email,
          createdBy: req.user.id
        });

        roleMessage = "Product Lead";
      }

      // ===== SAVE LEAD =====
      await newLead.save();

      // ===== SEND EMAIL =====
      await transporter.sendMail({
        from: `"BestBuy Electronics" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Your Lead Account Credentials",
        html: `
          <div style="font-family: Arial; padding:20px;">
            <h2 style="color:#2c3e50;">Welcome to BestBuy Electronics</h2>
            <p>Your account has been created successfully.</p>

            <div style="background:#f4f4f4; padding:15px; border-radius:6px;">
              <p><strong>Role:</strong> ${roleMessage}</p>
              <p><strong>Username:</strong> ${username}</p>
              <p><strong>Password:</strong> ${password}</p>
            </div>

            <p style="color:red;">
              Please change your password after first login.
            </p>

            <hr/>
            <p style="font-size:12px; color:gray;">
              © ${new Date().getFullYear()} BestBuy Electronics
            </p>
          </div>
        `
      });

      return res.status(201).json({
        message: `${roleMessage} created successfully and email sent`
      });

    } catch (err) {
      console.error("CREATE LEAD ERROR:", err);

      return res.status(500).json({
        message: "Lead created but email failed. Check email configuration."
      });
    }
  }
);

module.exports = router;