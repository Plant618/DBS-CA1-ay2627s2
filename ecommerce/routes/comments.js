const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, commentController.getAllComments);
router.post("/create", verifyToken, commentController.createComments);
router.delete("/delete", verifyToken, commentController.deleteComments);

module.exports = router;