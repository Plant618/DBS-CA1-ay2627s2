const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");

router.get("/", reviewController.getAllReviews);
router.post("/", reviewController.createReviews);
router.put("/", reviewController.updateReviews);
router.delete("/", reviewController.deleteReviews);

module.exports = router;