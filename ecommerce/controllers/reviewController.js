const reviewModel = require("../models/reviewModel");

// ----------------------------------------------------
// Get reviews
// ----------------------------------------------------

module.exports.getReviews = async (req, res) => {
    try {
        let member_id = Number(req.query.member_id);

        const review = await reviewModel.getReviews(member_id);
        res.status(200).json({ success: true, review });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error." });
    }
};

// ----------------------------------------------------
// Create reviews
// ----------------------------------------------------
module.exports.createReviews = function (req, res) {
    const member_id = req.user.id;
    const product_id = Number(req.body.productId);
    const rating = Number(req.body.rating);
    const text = req.body.text;

    return reviewModel
        .createReviews(member_id, product_id, rating, text)
        .then(function () {
            return res.status(201).json({ success: true, message: "Review created successfully!"});
        })
        .catch(function (error) {
            console.error(error);

            const errorMessage = error.message;

            if (errorMessage == "Member_id, product_id, rating and text cannot be null") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == "Review text cannot be empty") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == "Rating can only be between 1 and 5 (inclusive)") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == "Review for this product by this member already exists") {
                return res.status(409).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Product with product id (${product_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) has not purchased product with product id (${product_id})`) {
                return res.status(403).json({ error: error.message });

            } else if (error.code === "22P02") {
                return res.status(400).json({ error: "Invalid parameter datatype." });
        
            // Server error 
            } else {
                return res.status(500).json({ error: "Internal server error" });

            }

        });
}

// ----------------------------------------------------
// Update reviews
// ----------------------------------------------------
module.exports.updateReviews = function (req, res) {
    const review_id = Number(req.body.reviewId);
    const member_id = req.user.id;
    const rating = Number(req.body.rating);
    const text = req.body.text;

    return reviewModel
        .updateReviews(review_id, member_id, rating, text)
        .then(function () {
            return res.status(200).json({ success: true, message: "Review updated successfully!" });
        })
        .catch(function (error) {
            console.error(error);

            const errorMessage = error.message;

            if (errorMessage == "Review_id, member_id, rating and text cannot be null") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == "Text cannot be empty") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == "Rating has to be between 1 and 5 (inclusive)") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Review with review id (${review_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) did not create review with review id (${review_id})`) {
                return res.status(403).json({ error: error.message });

            } else if (error.code === "22P02") {
                return res.status(400).json({ error: "Invalid parameter datatype." });

            // Server error 
            } else {
                return res.status(500).json({ error: "Internal server error" });

            }

        });
}

// ----------------------------------------------------
// Delete reviews
// ----------------------------------------------------
module.exports.deleteReviews = function (req, res) {
    const review_id = Number(req.body.reviewId);
    const member_id = req.user.id;

    return reviewModel
        .deleteReviews(review_id, member_id)
        .then(function () {
            return res.status(200).json({ success: true, message: "Review deleted successfully" });
        })
        .catch(function (error) {
            console.error(error);

            const errorMessage = error.message;

            if (errorMessage == "Review id and member id cannot be null") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Review with review id (${review_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) did not create review with review id (${review_id})`) {
                return res.status(403).json({ error: error.message });

            } else if (error.code === "22P02") {
                return res.status(400).json({ error: "Invalid parameter datatype." });

            // Server error 
            } else {
                return res.status(500).json({ error: "Internal server error" });

            }

        });
}



