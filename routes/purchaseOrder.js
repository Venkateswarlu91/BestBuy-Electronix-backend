const express = require("express");
const router = express.Router();
const PurchaseOrder = require("../models/PurchaseOrder");
const Product = require("../models/Product");
const { verifyToken, verifyRole } = require("../middleware/authMiddleware");

// ================= CREATE PURCHASE ORDER =================
router.post("/create", verifyToken, verifyRole(["PRODUCT_LEAD", "MANAGER"]), async (req, res) => {
  try {
    const { supplierName, supplierAddress, products } = req.body;

    if (!supplierName || !supplierAddress || !products || !products.length) {
      return res.status(400).json({ message: "All fields required" });
    }

    // Generate unique Purchase Order ID
    const orderId = `PO-${Date.now()}`;

    // Update on-order quantities in products
    for (const item of products) {
      const product = await Product.findOne({ productId: item.productId });
      if (!product) return res.status(404).json({ message: `Product ${item.productId} not found` });

      product.onOrder += Number(item.quantity);
      await product.save();
    }

    const po = new PurchaseOrder({ orderId, supplierName, supplierAddress, products, createdBy: req.user.id });
    await po.save();

    res.status(201).json({ message: "Purchase Order created successfully", po });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================= GET ALL PURCHASE ORDERS =================
router.get("/", verifyToken, verifyRole(["PRODUCT_LEAD", "MANAGER"]), async (req, res) => {
  const orders = await PurchaseOrder.find().sort({ createdAt: -1 });
  res.json(orders);
});

// ================= UPDATE INVENTORY =================
router.put("/update-inventory/:productId", verifyToken, verifyRole(["PRODUCT_LEAD", "MANAGER"]), async (req, res) => {
  const { stockChange, damaged = 0, shrinkage = 0 } = req.body;

  try {
    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Stock adjustments (FR 6.5)
    if (stockChange) product.stock += Number(stockChange);
    if (damaged) product.damaged += Number(damaged);
    if (shrinkage) product.shrinkage += Number(shrinkage);

    await product.save();

    res.json({ message: "Inventory updated successfully", product });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;