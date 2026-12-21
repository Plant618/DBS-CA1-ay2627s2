const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController.js");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

router.get("/", verifyToken, verifyAdmin, adminController.getSaleOrderSummary);

module.exports = router;