const { query } = require("../config/database");

// GET ALL REVIEW 
// module.exports.getAllReviews = function getAllReviews() {
//     const sql = 'SELECT * FROM get_reviews()';
//     return query(sql).then(function (result) {
//         const rows = result.rows;
//         console.log("DATABASE RESULT:", result.rows);

//         return rows;
//     });
// };

module.exports.getAllReviews = function getAllReviews() {
    // ::TEXT - To cast as string (so it doesn't get affected by database.js config)
    const sql = `
        SELECT
            id,
            member_id,
            product_id,
            rating,
            text,
            last_updated::TEXT AS last_updated
        FROM get_reviews()
    `;

    return query(sql).then(result => {
        console.log("DATABASE RESULT:", result.rows);
        return result.rows;
    });
};

// CREATE REVIEW 
module.exports.createReviews = function createReviews(member_id, product_id, rating, text) {
    return query('CALL create_review($1, $2, $3, $4)', [member_id, product_id, rating, text])
        .then(function (result) {
            console.log('Review created successfully');
        })
        .catch(function (error) {
            throw error;
        });
};

// UPDATE REVIEW 
module.exports.updateReviews = function updateReviews(review_id, member_id, rating, text) {
    return query('CALL update_review($1, $2, $3, $4)', [review_id, member_id, rating, text])
        .then(function (result) {
            console.log('Review updated successfully');
        })
        .catch(function (error) {
            throw error;
        })
};

// DELETE REVIEW
module.exports.deleteReviews = function deleteReviews(review_id, member_id) {
    return query('CALL delete_review($1, $2)', [review_id, member_id])
        .then(function (result) {
            console.log('Review deleted successfully');
        })
        .catch(function (error) {
            throw error;
        })
};