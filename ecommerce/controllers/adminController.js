const adminModel = require("../models/adminModel");

const getSaleOrderSummary = async (req, res) => {
    const {
        gender,
        dobStart,
        dobEnd,
        orderDateStart,
        orderDateEnd,
        status,
        quantityMin,
        quantityMax,
        country,
        productType,
        sortBy,
        sortOrder
    } = req.query;

    return adminModel
        .getSaleOrderSummary(
            gender,
            dobStart,
            dobEnd,
            orderDateStart,
            orderDateEnd,
            status,
            quantityMin,
            quantityMax,
            country,
            productType,
            sortBy,
            sortOrder
        )
        .then(function(data) {
            return res.status(200).json({ success: true, data: data });
        })
        .catch(function (error) {
            console.error(error);

            const errorMessage = error.message;

            if (errorMessage == `Invalid sorting option: ${sortBy}`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid sorting order: ${sortOrder}`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid filter_member_gender: ${gender}`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid filter_sale_order_status: ${status}`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid filter_sale_order_item_quantity_min: ${quantityMin}`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid filter_sale_order_item_quantity_max: ${quantityMax}`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid filter_sale_order_item_quantity_min and filter_sale_order_item_quantity_max: Min must be less than max`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid member DOB range: Start date cannot be later than end date`) {
                return res.status(400).json({ error: error.message });

            } else if (errorMessage == `Invalid sale order date range: Start date cannot be later than end date`) {
                return res.status(400).json({ error: error.message });

            } else if (error.code === "22P02") {
                return res.status(400).json({ error: "Invalid parameter datatype." });

            // Server error 
            } else {
                return res.status(500).json({ error: "Internal server error" });

            }
        })
}


module.exports = { getSaleOrderSummary };