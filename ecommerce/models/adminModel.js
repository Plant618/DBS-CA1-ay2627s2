const { query } = require("../config/database");

// GET DATA
module.exports.getSaleOrderSummary = function getSaleOrderSummary(
    gender, dobStart, dobEnd, orderDateStart, orderDateEnd, status,
    quantityMin, quantityMax, country, productType, sortBy, sortOrder) {

    const sql = `
        SELECT 
            sale_order_id,
            order_datetime::TEXT,
            username,
            gender,
            product_name,
            product_type,
            quantity,
            unit_price,
            total_amount,
            status,
            total_orders,
            total_revenue,
            num_customers,
            avg_order_value,
            top_product_quantity_sold,
            age_group,
            age_group_total_spending 
        FROM get_sale_order_summary(
            filter_member_gender => $1,
            filter_member_dob_start => $2,
            filter_member_dob_end => $3,
            filter_sale_order_datetime_start => $4,
            filter_sale_order_datetime_end => $5,
            filter_sale_order_status => $6,
            filter_sale_order_item_quantity_min => $7,
            filter_sale_order_item_quantity_max => $8,
            filter_product_country => $9,
            filter_product_product_type => $10,
            sort_by => $11,
            sort_order => $12
        );
    `;

    return query(sql, [gender, dobStart, dobEnd, orderDateStart, orderDateEnd, status,
        quantityMin, quantityMax, country, productType, sortBy, sortOrder])
        .then(function (result) {
            const rows = result.rows;
            return rows;        
    });
};

