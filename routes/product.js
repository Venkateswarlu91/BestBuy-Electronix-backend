const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { verifyToken, verifyRole } = require("../middleware/authMiddleware");

const router = express.Router();

/* =========================================================
   ADD PRODUCT (MANAGER ONLY)
========================================================= */
router.post(
  "/add",
  verifyToken,
  verifyRole(["MANAGER"]),
  async (req, res) => {
    try {
      const {
        productId,
        name,
        brand,
        productType,
        productCategory,
        catalogType,
        color,
        material,
        price,
        postalCode,
        stock,
        image
      } = req.body;

      // Validate required fields
      if (
        !productId ||
        !name ||
        !brand ||
        !productType ||
        !productCategory ||
        !catalogType ||
        !color ||
        !material ||
        price == null ||
        !postalCode ||
        stock == null
      ) {
        return res.status(400).json({
          message: "All required fields must be filled"
        });
      }

      // Check duplicate product
      const existing = await Product.findOne({ productId });
      if (existing) {
        return res.status(400).json({
          message: "Product already exists"
        });
      }

      const priceNumber = parseFloat(price);
      const stockNumber = parseInt(stock);

      if (isNaN(priceNumber) || isNaN(stockNumber)) {
        return res.status(400).json({
          message: "Price and Stock must be valid numbers"
        });
      }

      const newProduct = new Product({
        productId,
        name,
        brand,
        productType,
        productCategory,
        catalogType,
        color,
        material,
        price: priceNumber,
        postalCode,
        stock: stockNumber,
        image: image || "",
        status: stockNumber > 0 ? "Visible" : "Invisible"
      });

      await newProduct.save();

      res.status(201).json({
        message: "Product added successfully",
        product: newProduct
      });
    } catch (err) {
      console.error("ADD PRODUCT ERROR:", err);
      res.status(500).json({
        message: "Server error while adding product"
      });
    }
  }
);

/* =========================================================
   BULK UPDATE STOCK (MANAGER + PRODUCT_LEAD)
========================================================= */
router.put(
  "/bulk-update",
  verifyToken,
  verifyRole(["MANAGER", "PRODUCT_LEAD"]),
  async (req, res) => {
    try {
      const { products } = req.body;

      if (!Array.isArray(products)) {
        return res.status(400).json({
          message: "Products array is required"
        });
      }

      for (let item of products) {
        if (!mongoose.Types.ObjectId.isValid(item._id)) continue;

        const product = await Product.findById(item._id);
        if (!product) continue;

        const stockNumber = parseInt(item.stock);
        if (isNaN(stockNumber)) continue;

        product.stock = stockNumber;
        product.status = stockNumber > 0 ? "Visible" : "Invisible";

        await product.save();
      }

      res.status(200).json({
        message: "Inventory updated successfully"
      });
    } catch (error) {
      console.error("BULK UPDATE ERROR:", error);
      res.status(500).json({
        message: "Server error while updating stock"
      });
    }
  }
);

/* =========================================================
   GET ALL PRODUCTS
========================================================= */
router.get("/", verifyToken, async (req, res) => {
  try {
    let filter = {};

    // Only visible products for CUSTOMER & SALES_LEAD
    if (
      req.user.role === "SALES_LEAD" ||
      req.user.role === "CUSTOMER"
    ) {
      filter = { status: "Visible" };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (err) {
    console.error("GET ALL PRODUCTS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================================================
   UPDATE PRODUCT (MANAGER + PRODUCT_LEAD)
========================================================= */
router.put(
  "/:id",
  verifyToken,
  verifyRole(["MANAGER", "PRODUCT_LEAD"]),
  async (req, res) => {
    try {
      const { id } = req.params;

      let product = await Product.findOne({ productId: id });

      if (!product && mongoose.Types.ObjectId.isValid(id)) {
        product = await Product.findById(id);
      }

      if (!product) {
        return res.status(404).json({
          message: "Product not found"
        });
      }

      const priceNumber = parseFloat(req.body.price);
      const stockNumber = parseInt(req.body.stock);

      Object.assign(product, {
        ...req.body,
        price: isNaN(priceNumber) ? product.price : priceNumber,
        stock: isNaN(stockNumber) ? product.stock : stockNumber
      });

      product.status = product.stock > 0 ? "Visible" : "Invisible";

      await product.save();

      res.status(200).json({
        message: "Product updated successfully",
        product
      });
    } catch (err) {
      console.error("UPDATE PRODUCT ERROR:", err);
      res.status(500).json({
        message: "Server error while updating product"
      });
    }
  }
);

/* =========================================================
   DELETE PRODUCT (MANAGER + PRODUCT_LEAD)
========================================================= */
router.delete(
  "/:id",
  verifyToken,
  verifyRole(["MANAGER", "PRODUCT_LEAD"]),
  async (req, res) => {
    try {
      const { id } = req.params;

      let product = await Product.findOneAndDelete({ productId: id });

      if (!product && mongoose.Types.ObjectId.isValid(id)) {
        product = await Product.findByIdAndDelete(id);
      }

      if (!product) {
        return res.status(404).json({
          message: "Product not found"
        });
      }

      res.status(200).json({
        message: "Product permanently deleted"
      });
    } catch (error) {
      console.error("DELETE PRODUCT ERROR:", error);
      res.status(500).json({
        message: "Server error"
      });
    }
  }
);

/* =========================================================
   GET SINGLE PRODUCT
   ⚠️ KEEP THIS LAST
========================================================= */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }

    if (!product) {
      product = await Product.findOne({ productId: id });
    }

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    if (
      req.user.role === "SALES_LEAD" &&
      product.status !== "Visible"
    ) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    res.status(200).json(product);
  } catch (err) {
    console.error("GET PRODUCT ERROR:", err);
    res.status(500).json({
      message: "Server error while fetching product"
    });
  }
});
module.exports = router;