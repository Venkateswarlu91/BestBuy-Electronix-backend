const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    username: {
      type: String,
      required: true,
      unique: true
    },

    password: {
      type: String,
      required: true
    },

    dateOfBirth: {
      type: Date,
      required: true
    },

    mobile: {
      type: String,
      required: true
    },

    role: {
      type: String,
      default: "CUSTOMER"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);