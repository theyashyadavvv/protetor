const mongoose = require("mongoose");

const ProtectorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  img: { type: String, required: true },
  description: { type: String, required: true },
});

module.exports = mongoose.model("Protector", ProtectorSchema);
