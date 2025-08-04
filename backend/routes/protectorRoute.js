const express = require("express");
const router = express.Router();
const { getProtectors } = require("../controllers/protectorController");

// GET /api/protectors
router.get("/protectors", getProtectors);

module.exports = router;
