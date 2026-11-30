const { query } = require("../config/database");

// GET ALL COMMENT 
module.exports.getAllComments = function getAllComments() {
    const sql = 'SELECT * FROM get_comments()';
    return query(sql).then(function (result) {
        const rows = result.rows;

        return rows;
    });
};

// CREATE COMMENT 
module.exports.createComments = function createComments(review_id, parent_comment_id, member_id, text) {
    return query('CALL create_comment($1, $2, $3, $4)', [review_id, parent_comment_id, member_id, text])
        .then(function (result) {
            console.log('Comment created successfully');
        })
        .catch(function (error) {
            throw error;
        });
};

// DELETE COMMENT
module.exports.deleteComments = function deleteComments(comment_id, member_id) {
    return query('CALL delete_comment($1, $2)', [comment_id, member_id])
        .then(function (result) {
            console.log('Comment deleted successfully');
        })
        .catch(function (error) {
            throw error;
        })
};