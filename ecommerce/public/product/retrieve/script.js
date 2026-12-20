let allProducts = [];
let selectedCommentId = null;
let selectedReviewId = null;
let selectedDeleteCommentId = null;

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  // Check whether the user is viewing one product or all products
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const lastPart = window.location.pathname.split("/").pop();

  if (!isNaN(lastPart) && lastPart !== "") {
      loadProductDetails(lastPart);

  } else {
      loadProducts();
  }

});

// =============================================================
// TODO: Implement this function to create a comment
// This function should:
// 1. Read the review ID and comment text from the form
// 2. Send a POST request to /api/comment/create
// 3. Display a success or error message
// =============================================================
async function createComments() {
    const token = localStorage.getItem("token");
    // Get form data  
    const commentText = document.getElementById("commentText").value;

    const data = {
        text: commentText, 
        parentCommentId: selectedCommentId, 
        reviewId: selectedReviewId
    };

    console.log(data)

	try {
		const url = "/api/comment/create";

		const response = await fetch(url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json', 
				Authorization: `Bearer ${token}`
			},
			body: JSON.stringify(data)
		});

		const result = await response.json();

		if (!response.ok) {
        	// Show error message
        	showToast(result.error || "Failed to create comment.", "error");
            closeForm();

		} else {
			// Show success message
 	       	showToast("Comment created successfully!", "success");

            document.getElementById("commentText").value = "";
            closeForm();
            await loadAllComments();

		}

		// Clear form
        document.getElementById("commentText").value = "";

	} catch (err) {
        console.error("Error creating comment:", err);
        showToast("Something went wrong. Please try again.", "error");
	}
}

// =============================================================
// TODO: Implement this function to delete a comment
// This function should:
// 1. Read the comment ID from the form
// 2. Send a DELETE request to /api/comment/delete
// 3. Display a success or error message
// =============================================================
async function deleteComment(confirmDelete = false, commentId = null) {

    // Show delete popup
    if (!confirmDelete) {
        selectedDeleteCommentId = commentId;
        document.getElementById("deleteConfirmPopup").style.display = "flex";
        return;
    }

    if (selectedDeleteCommentId === null) {
        return;
    }

    const data = {
        commentId: selectedDeleteCommentId
    };  

    const token = localStorage.getItem("token");

    try {
		const url = "/api/comment/delete";

		const response = await fetch(url, {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json', 
				Authorization: `Bearer ${token}`
			},
			body: JSON.stringify(data)
		});

        const result = await response.json();

        if (!response.ok) {
            showToast(result.error || "Failed to delete comment.", "error");
            closeDeletePopup();
            return;
        }

        closeDeletePopup();

        showToast("Comment deleted successfully!", "success");

        await loadAllComments();

    } catch (error) {
        console.error("Delete comment error:", error);

        showToast("Something went wrong. Please try again.", "error");

        closeDeletePopup();
    }
}

async function loadProducts() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/product/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.products;
      renderProducts(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load products. Please try again.");
  }
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
    const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;
    return `
      <div class="product-card" onclick="viewProduct(${p.id})">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">${p.productType || "Bottle"}</span>
        </div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-description">${p.description || "No description available."}</div>
          <div class="product-country">🌏 Made in ${p.country || "N/A"}</div>
          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>
          <button class="btn-review" onclick="goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
            ✍️ Write a Review
          </button>
        </div>
      </div>`;
  }).join("");
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !category || p.productType === category;
    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  else if (sort === "price-desc") filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  else if (sort === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(filtered);
}

function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", decodeURIComponent(productName));
  window.location.href = "/review/create";
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function showError(msg) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = "message error";
}

function viewProduct(productId) {
  window.location.href =
    `/product/retrieve/${productId}`;
}

async function loadProductDetails(productId) {
    const token = localStorage.getItem("token");

    try {
        const res = await fetch(`/api/product/retrieve/${productId}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await res.json();

        if (data.success) {
            displayProductDetails(data.product);

            console.log("Reviews:", data.reviews);

            displayReviews(data.reviews);

            // Fetch all comments once
            loadAllComments();

          } else {
            showError(data.message);
        }

    } catch (err) {
        console.error(err);
        showError("Failed to load product details.");
    }
}

function displayProductDetails(product) {
    const container = document.getElementById("productDetails");

    container.innerHTML = `
        <h2>Product Details</h2>

        <table class="product-details-table">
            <tr>
                <th>Product ID</th>
                <td>${product.id}</td>
            </tr>
            <tr>
                <th>Product Name</th>
                <td>${product.name}</td>
            </tr>
            <tr>
                <th>Description</th>
                <td>${product.description || "No description available."}</td>
            </tr>
            <tr>
                <th>Product Type</th>
                <td>${product.productType || "N/A"}</td>
            </tr>
            <tr>
                <th>Country</th>
                <td>${product.country || "N/A"}</td>
            </tr>
            <tr>
                <th>Unit Price</th>
                <td>S$${Number(product.unitPrice).toFixed(2)}</td>
            </tr>
            <tr>
                <th>Stock Quantity</th>
                <td>${product.stockQuantity}</td>
            </tr>
        </table>
    `;
}

function displayReviews(reviews) {
    const container = document.getElementById("reviewsContainer");

    if (!reviews || reviews.length === 0) {
        container.innerHTML = "<p class='no-reviews'>No reviews yet. Be the first to review!</p>";
        return;
    }

    container.innerHTML = reviews.map(review => `
        <div class="review-card">

            <div class="review-header">
                <div class="review-avatar">
                    ${review.memberUsername.charAt(0).toUpperCase()}
                </div>

                <div class="review-user-info">
                    <strong>${review.memberUsername}</strong>
                    <span>Posted a review</span>
                </div>

                <div class="review-date">
                    ${formatDate(review.lastUpdated)}
                </div>
            </div>

            <div class="rating-container">
                <span class="rating-label">Rating</span>
                ${displayStarRating(review.rating)}
            </div>

            <div class="review-content">
                <p>Review Text: ${review.text}</p>
            </div>

            <button
                type="button"
                class="btn-comment"
                onclick="openCommentForm(null, ${review.id})">
                Write a Comment
            </button>

            <div class="review-footer">
                <span><i class="bx bx-message-rounded"></i> Comments</span>
            </div>

            <div class="comments-section" id="comments-${review.id}">
                <p class="loading-comments">Loading comments...</p>
            </div>

        </div>
    `).join("");
}

async function loadAllComments() {
    const token = localStorage.getItem("token");

    try {
        const res = await fetch("/api/comment/", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await res.json();

        if (data.success) {
            displayAllComments(data.comments);
        } else {
            console.error(data.message);
        }

    } catch (err) {
        console.error("Failed to retrieve comments:", err);
    }
}

function displayAllComments(allComments) {
    if (!Array.isArray(allComments)) {
        console.error("Comments should be an array:", allComments);
        return;
    }

    console.log("All comments:", allComments);

    document.querySelectorAll(".comments-section").forEach(container => {
        const reviewId = Number(container.id.replace("comments-", ""));

        const reviewComments = allComments.filter(comment =>
            Number(comment.review_id ?? comment.reviewId) === reviewId
        );

        console.log("Comments for review", reviewId, reviewComments);

        // Top-level comments have no parent comment
        const topLevelComments = reviewComments.filter(comment => {
            const parentId = comment.parent_comment_id ?? comment.parentCommentId;
            return parentId == null;
        });

        if (topLevelComments.length === 0) {
            container.innerHTML = "<p>No comments yet.</p>";
            return;
        }

        container.innerHTML = topLevelComments
            .map(comment => renderComment(comment, reviewComments))
            .join("");
    });
}

function renderComment(comment, allComments) {

    const replies = allComments.filter(c => {
        const parentId = c.parent_comment_id ?? c.parentCommentId;

        return parentId != null &&
            Number(parentId) === Number(comment.id);
    });

    const username = comment.username || "User";
    const commentText = comment.comment_text || comment.text || "";

    const currentUsername = localStorage.getItem("username");
    const isOwnComment = username === currentUsername;

    return `
        <div class="comment">

            <div class="comment-header">
                <div class="comment-avatar">
                    ${username.charAt(0).toUpperCase()}
                </div>

                <strong>${username}</strong>
            </div>

            <p class="comment-text">${commentText}</p>

            <div class="comment-actions">

                <button
                    type="button"
                    class="btn-reply"
                    onclick="openCommentForm(${comment.id}, ${comment.reviewId})">
                    Reply
                </button>

                ${isOwnComment ? `
                    <button
                        type="button"
                        class="btn-delete-comment"
                        onclick="deleteComment(false, ${comment.id})">
                        Delete
                    </button>
                ` : ""}

            </div>

            ${replies.length > 0 ? `
                <div class="replies">
                    ${replies.map(reply =>
                        renderComment(reply, allComments)
                    ).join("")}
                </div>
            ` : ""}

        </div>
    `;
}

function formatDate(date) {
  if (!date) return "Not available";

  const formattedDate = new Date(date);

  if (isNaN(formattedDate.getTime())) {
      return "Invalid Date";
  }

  // Formats date into (DD/MM/YYYY, HH:MM:SS AM/PM - EG 12/4/2026, 5:03:50 PM)
  return date
        ? new Date(date).toLocaleString("en-US", {
            month: "numeric",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        })
        : "Not available";
}

function displayStarRating(rating) {
    let stars = "";

    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += `<i class="bx bxs-star star active"></i>`;
        } else {
            stars += `<i class="bx bx-star star"></i>`;
        }
    }

    return `<div class="rating">${stars}</div>`;
}

// Open comment popup
function openCommentForm(commentID, reviewID) {
    selectedCommentId = commentID;
    selectedReviewId = reviewID;

    console.log('Comment id: ' + selectedCommentId);
    console.log('Review id: ' + selectedReviewId);

    const popup = document.getElementById("createCommentForm");
    popup.style.display = "flex";
}

// Close comment popup
function closeForm() {
    const popup = document.getElementById("createCommentForm");
    popup.style.display = "none";
    selectedCommentId = null;
    selectedReviewId = null;
}

function showToast(msg, type) {
    const el = document.getElementById("message2");

    el.textContent = msg;

    if (type === "error") {
        el.className = "message2 error";
    } else {
        el.className = "message2 success";
    }

    // Show the toast
    el.classList.add("show");

    // Hide the toast after 3 seconds
    setTimeout(() => {
        el.classList.remove("show");
    }, 3000);
}

// Close delete comment popup
function closeDeletePopup() {
    document.getElementById("deleteConfirmPopup").style.display = "none";
    selectedDeleteCommentId = null;
}