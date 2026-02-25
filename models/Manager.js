const mongoose = require("mongoose");

const managerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "MANAGER" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Manager", managerSchema);