const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, reviewController.getAllReviews);
router.post("/", verifyToken, reviewController.createReviews);
router.put("/", verifyToken, reviewController.updateReviews);
router.delete("/", verifyToken, reviewController.deleteReviews);

module.exports = router;