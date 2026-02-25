const mongoose = require("mongoose");

const salesLeadSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true // ensures no duplicate sales leads
    },
    password: {
      type: String,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager", // references the manager who created this lead
      required: true
    },
    role: {
      type: String,
      default: "SALES_LEAD",
      enum: ["SALES_LEAD"] // restricts role strictly
    }
  },
  { timestamps: true } // automatically adds createdAt and updatedAt
);

module.exports = mongoose.model("SalesLead", salesLeadSchema);