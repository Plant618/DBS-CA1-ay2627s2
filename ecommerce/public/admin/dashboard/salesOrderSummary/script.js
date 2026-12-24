// Basic instructions are provided to guide students.
// Students are required to implement any additional code deem necessary
// for their app to work.
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins away
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // Set default date range: last 6 months to today
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
});

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

// =============================================================
// TODO: Implement this function to load the sales order summary
// This function should:
// 1. Read the filter values from the form
// 2. Send a GET request to the API endpoint with the filters
// 3. Display the results in the table 
// 4. Update the stat cards with the summary data
// =============================================================
async function loadSummary() {
  const message = document.getElementById("message");

  // Get data from form 
  const filters = {
    gender: document.getElementById("genderFilter").value,
    dobStart: document.getElementById("startDateDOB").value,
    dobEnd: document.getElementById("endDateDOB").value,

    orderDateStart: document.getElementById("startDate").value,
    orderDateEnd: document.getElementById("endDate").value,

    status: document.getElementById("statusFilter").value,

    quantityMin: document.getElementById("minQuantity").value,
    quantityMax: document.getElementById("maxQuantity").value,

    country: document.getElementById("country").value.trim(),
    productType: document.getElementById("productCategory").value,

    sortBy: document.getElementById("sortBy").value,
    sortOrder: document.getElementById("sortOrder").value
  };

  const params = new URLSearchParams();

  if (filters.gender !== "") {
    params.append("gender", filters.gender);
  }

  if (filters.dobStart !== "") {
    params.append("dobStart", filters.dobStart);
  }

  if (filters.dobEnd !== "") {
    params.append("dobEnd", filters.dobEnd);
  }

  if (filters.orderDateStart !== "") {
    params.append("orderDateStart", filters.orderDateStart);
  }

  if (filters.orderDateEnd !== "") {
    params.append("orderDateEnd", filters.orderDateEnd);
  }

  if (filters.status !== "") {
    params.append("status", filters.status);
  }

  if (filters.quantityMin !== "") {
    params.append("quantityMin", filters.quantityMin);
  }

  if (filters.quantityMax !== "") {
    params.append("quantityMax", filters.quantityMax);
  }

  if (filters.country !== "") {
    params.append("country", filters.country);
  }

  if (filters.productType !== "") {
    params.append("productType", filters.productType);
  }

  params.append("sortBy", filters.sortBy);
  params.append("sortOrder", filters.sortOrder);

  const token = localStorage.getItem("token");

  try {
    const response = await fetch(
      `/api/admin?${params.toString()}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      }
    );

    const result = await response.json();

    if (response.ok || result.success) {

      // Display data
      renderTable(result.data);
      updateStatCards(result.data);
      loadTop3Products(result.data);
      loadAgeGroupData(result.data);
      loadCustomerAverageOrder(result.data);

      // Show success message
      showMessage(
        message,
        `Successfully loaded ${result.data.length} records.`,
        "success"
      );
    }


  } catch (error) {
    console.error(error);
    clearTable();

    // show error message
    showMessage(
      message,
      error.message || "Unable to load sales order summary.",
      "error"
    );

  }

}

// =============================================================
// TODO: Implement this function to render the table
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Loop through the rows and generate HTML table rows
// 3. Display the rows in the table body
// =============================================================
function renderTable(rows) {

  if (rows.length == 0) {
    // Display no rows message
    document.getElementById("summaryTableBody").innerHTML = `
      <tr>
        <td>No rows returned</td>
      </tr>
    `;
    return;
  }

  let tempHTML = "";

  for (let i = 0; i <  rows.length; i++) {
    console.log(rows[i])

    const orderDate = new Date(rows[i].orderDatetime);
  
    tempHTML += `
      <tr>
        <td>${rows[i].saleOrderId}</td>
        <td>${orderDate.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })}</td>
        <td>${rows[i].username || "-"}</td>
        <td>${rows[i].gender || "-"}</td>
        <td>${rows[i].productName || "-"}</td>
        <td>${rows[i].productType || "-"}</td>
        <td>${rows[i].quantity}</td>
        <td>${rows[i].unitPrice}</td>
        <td>$${rows[i].totalAmount}</td>
        <td>${rows[i].status || "-"}</td>
      </tr>
    `;
  }

  document.getElementById("summaryTableBody").innerHTML = tempHTML;

}

// =============================================================
// TODO: Implement this function to update the stat cards
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Calculate the total orders, total revenue, total customers
//    and average order value 
// 3. Display the values in the stat cards
// =============================================================
function updateStatCards(rows) {

  if (rows.length == 0) {
    document.getElementById("statTotalOrders").textContent = "-";

    document.getElementById("statTotalRevenue").textContent = "-";

    document.getElementById("statTotalCustomers").textContent = "-";

    document.getElementById("statAvgOrder").textContent = "-";


    return;
  }

  // Data returned 
  let data = {
    totalOrder: rows[0].totalOrders, 
    totalRevenue: rows[0].totalRevenue, 
    numCustomers: rows[0].numCustomers
  }

  console.log(rows);
  console.log(data);

  let totalOrders = 0;
  let totalRevenue = 0;
  let totalCustomers = 0;
  let avgOrderValue = 0;
  let orderIDs = [];
  let customerUsernames = [];

  for (let i = 0; i < rows.length; i++) {

    // Only count order id when not already counted
    if (!orderIDs.includes(rows[i].saleOrderId)) {
      orderIDs.push(rows[i].saleOrderId);
      totalOrders++;
    }

    // Calculate total revenue
    totalRevenue += Number(rows[i].totalAmount);

    // Calculate total customers that haven't been counted
    if (!customerUsernames.includes(rows[i].username)) {
      customerUsernames.push(rows[i].username);
      totalCustomers++;
    }
  }

  // Average order value 
  if (totalOrders > 0) {
    avgOrderValue = totalRevenue / totalOrders;
  }

  // Display values
  document.getElementById("statTotalOrders").textContent = totalOrders;

  document.getElementById("statTotalRevenue").textContent = "$" + totalRevenue.toFixed(2);

  document.getElementById("statTotalCustomers").textContent = totalCustomers;

  document.getElementById("statAvgOrder").textContent = "$" + avgOrderValue.toFixed(2);

}

function clearTable() {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="10" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click <strong>Search</strong> to load data.</p>
        </div>
      </td>
    </tr>`;

  // Reset stat cards
  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
    .forEach((id) => {
      document.getElementById(id).textContent = "–";
    });
}

function resetFilters() {
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDateDOB").value = "";
  document.getElementById("endDateDOB").value = "";
  document.getElementById("productCategory").value = "";
  document.getElementById("minQuantity").value = "";
  document.getElementById("maxQuantity").value = "";
  document.getElementById("country").value = "";
  document.getElementById("genderFilter").value = "";
  document.getElementById("statusFilter").value = "";
  document.getElementById("sortBy").value = "order_date";
  document.getElementById("sortOrder").value = "DESC";

  clearTable();
  document.getElementById("message").className = "message hidden";
}


// =============================================================
// TODO: Implement this function to export the table as CSV
// This function should:
// 1. Read the table rows from the HTML table
// 2. Convert the rows to CSV format
// 3. Trigger a file download
// =============================================================
function exportCSV() {

  let data = '';

  // Read table rows from HTML table
  let tableBody = document.getElementById('summaryTableBody');
  let table = document.getElementById('summaryTable');

  // Get all <tr></tr>
  let rows = tableBody.querySelectorAll('tr');

  if (rows.length == 1) {
    console.log("No data to export");
    showMessage(
        message,
        `No data to export`,
        "error"
    );
    return;
  }

  let headers = table.querySelectorAll('thead th');

  // Loop through to get headers
  for (let i = 0; i < headers.length; i++) {

    // If not last row add ","
    if (i + 1 < headers.length) {
      data += headers[i].textContent + ',';

    // If last row don't add ","
    } else {
      data += headers[i].textContent;

    }
  }
  
  // new line
  data += '\n';

  // Loop through rows to get data
  for (let i = 0; i < rows.length; i++) {

    // Get all <th></th> / <td></td> 
    let currCols = rows[i].querySelectorAll('td');
    let currData = '';

    for (let j = 0; j < currCols.length; j++) {

      // If not last row add ","
      if (j + 1 < currCols.length) {
        currData += currCols[j].textContent + ',';

      // If last row don't add ","
      } else {
        currData += currCols[j].textContent;

      }

    }

    data += currData;

    // new line
    data += '\n';
  }

  console.log('Export data:\n' + data);

  // Trigger download 
  const link = document.createElement('a');
  link.href = 'data:text/csv;charset=utf-8,' + encodeURI(data);
  // open in new tab
  link.target = '_blank';
  link.download = 'data.csv';
  link.click();
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function loadTop3Products(rows) {
  if (rows.length == 0) {
    return;
  }

  const topProducts = document.getElementById("topProducts");
  let tempHTML = "";
  let products = [];
  let productName = [];

  for (let i = 0; i < rows.length; i++) {

    // Add to products if not already added and is a top 3 product
    if (rows[i].topProductQuantitySold != null && !productName.includes(rows[i].productName)) {
      products.push({
          productName: rows[i].productName,
          quantitySold: Number(rows[i].topProductQuantitySold)
      });    

      productName.push(rows[i].productName);
    }
  }

  // Sort products by quantity sold 
  products.sort(function(a, b) {
      return b.quantitySold - a.quantitySold;
  });

  // Display top 3 products 
  for (let i = 0; i < products.length && i < 3; i++) {

    tempHTML += `
        <div class="top-product-item">
            <div class="top-product-info">
                <span class="product-rank">#${i + 1}</span>
                <span class="product-name">
                    ${products[i].productName}
                </span>
            </div>

            <span class="product-quantity">
                ${products[i].quantitySold} sold
            </span>
        </div>
    `;
  }

  topProducts.innerHTML = tempHTML;

}

function loadAgeGroupData(rows) {
  const ageGroupSummary = document.getElementById("ageGroupSummary");

  let tempHTML = "";
  let ageGroups = [];
  let totalSpending = 0;

  if (rows.length == 0) {
      return;
  }

  // Get unique age groups
  for (let i = 0; i < rows.length; i++) {
      if (
          rows[i].ageGroup != null &&
          !ageGroups.includes(rows[i].ageGroup)
      ) {
          ageGroups.push(rows[i].ageGroup);
      }
  }

  // Calculate total spending across unique age groups
  for (let i = 0; i < ageGroups.length; i++) {
      let groupData = rows.find(function(row) {
          return row.ageGroup === ageGroups[i];
      });

      totalSpending += Number(groupData.ageGroupTotalSpending);
  }

  // Display each age group
  for (let i = 0; i < ageGroups.length; i++) {

    let customerUsername = [];
    let totalCustomers = 0;

    let groupData = rows.find(function(row) {
        return row.ageGroup === ageGroups[i];
    });

    // Count unique customers
    for (let j = 0; j < rows.length; j++) {

        if (rows[j].ageGroup === ageGroups[i]) {

            if (
                rows[j].username != null &&
                !customerUsername.includes(rows[j].username)
            ) {
                customerUsername.push(rows[j].username);
                totalCustomers++;
            }
        }
    }

    let spending = Number(groupData.ageGroupTotalSpending);

    let percentage = totalSpending > 0
        ? (spending / totalSpending) * 100
        : 0;

    tempHTML += `
        <div class="age-group-item">

            <div class="age-group-header">
                <span class="age-group-name">
                    ${ageGroups[i]}
                </span>

                <span class="age-group-spending">
                    $${spending.toFixed(2)}
                </span>
            </div>

            <div class="age-group-customers">
                👤 ${totalCustomers} customers
            </div>

            <div class="age-group-progress">
                <div class="age-group-progress-bar"
                      style="width: ${percentage}%">
                </div>
            </div>

            <div class="age-group-percentage">
                ${percentage.toFixed(1)}% of total spending
            </div>

        </div>
    `;
  }

  ageGroupSummary.innerHTML = tempHTML;
}

function loadCustomerAverageOrder(rows) {
  const customerAverageOrder = document.getElementById("customerAverageOrder");
  let tempHTML = `
    <table class="customer-average-table">
        <thead>
            <tr>
                <th>Username</th>
                <th>Gender</th>
                <th>Age Group</th>
                <th>Average Order Value</th>
            </tr>
        </thead>
        <tbody>
  `;  
  let customerUsername = [];

  if (rows.length == 0) {
    return;
  }

  for (let i = 0; i < rows.length; i++) {

    // Display each customer only once
    if (!customerUsername.includes(rows[i].username)) {

        customerUsername.push(rows[i].username);

        tempHTML += `
            <tr>
                <td>${rows[i].username}</td>
                <td>${rows[i].gender}</td>
                <td>${rows[i].ageGroup}</td>
                <td>$${Number(rows[i].avgOrderValue).toFixed(2)}</td>
            </tr>
        `;
    }
  }

  tempHTML += `
          </tbody>
      </table>
  `;

  customerAverageOrder.innerHTML = tempHTML;
}