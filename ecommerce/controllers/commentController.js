const commentModel = require("../models/commentModel");

// ----------------------------------------------------
// Get all comments
// ----------------------------------------------------

module.exports.getAllComments = async (req, res) => {
    try {
        const comment = await commentModel.getAllComments();
        res.status(200).json({ success: true, comments: comment });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error." });
    }
};

// ----------------------------------------------------
// Create comments
// ----------------------------------------------------
module.exports.createComments = function (req, res) {
    const member_id = req.user.id;
    const review_id = Number(req.body.reviewId);
    let parent_comment_id = req.body.parentCommentId;

    if (parent_comment_id != null) {
        parent_comment_id = Number(parent_comment_id);
    }

    const text = req.body.text;

    return commentModel
        .createComments(review_id, parent_comment_id, member_id, text)
        .then(function () {
            return res.status(201).json({ success: true, message: "Comment created successfully!"});
        })
        .catch(function (error) {
            console.error(error);

            const errorMessage = error.message;

            if (errorMessage == "Review id, member id and text cannot be null") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == "Comment text cannot be empty") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Review with review id (${review_id}) was not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) was not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Creator of the review cannot make a top level comment`) {
                return res.status(403).json({ error: error.message });

            } else if (errorMessage == `Parent comment with parent comment id (${parent_comment_id}) was not found`) {
                return res.status(404).json({ error: error.message });
                
            } else if (errorMessage == `Parent comment with parent comment id (${parent_comment_id}) does not belong to review with review id (${review_id})`) {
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
// Delete comments
// ----------------------------------------------------
module.exports.deleteComments = function (req, res) {
    const comment_id = Number(req.body.commentId);
    const member_id = req.user.id;

    return commentModel
        .deleteComments(comment_id, member_id)
        .then(function () {
            return res.status(200).json({ message: "Comment deleted successfully" });
        })
        .catch(function (error) {
            console.error(error);

            const errorMessage = error.message;

            if (errorMessage == "Comment id and member id cannot be null") {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Comment with comment id (${comment_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Member with member id (${member_id}) not found`) {
                return res.status(404).json({ error: error.message });

            } else if (errorMessage == `Comment with comment id (${comment_id}) does not belong member with member id (${member_id})`) {
                return res.status(403).json({ error: error.message });

            } else if (error.code === "22P02") {
                return res.status(400).json({ error: "Invalid parameter datatype." });

            // Server error 
            } else {
                return res.status(500).json({ error: "Internal server error" });

            }

        });
}



