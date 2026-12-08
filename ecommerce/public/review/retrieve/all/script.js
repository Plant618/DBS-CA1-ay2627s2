
document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // Fetch all reviews 
    const reviews = await getReviews(token);

    // Filter by current member
    const currMemberId = localStorage.getItem("memberId");

    let filteredReviews = filterReviews(reviews, currMemberId)

    // Display the reviews 
    displayReviews(filteredReviews);

});

// Refreshes data when back button clicked
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

function logout() {
	localStorage.clear();
	window.location.href = "/auth/login";
}

async function getReviews(token) {
    try {
		const url = "/api/review";

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const results = await response.json();

        if (results.success) {
            return results.review;

        } else {
        	// Show error message
            showToast(result.error || "Failed to fetch review.", "error");
        }

    } catch (err) {
        console.error("Error fetching review:", err);
        showToast("Something went wrong. Please try again.", "error");
    }
}

function showToast(msg, type) {
    const el = document.getElementById("message");

    el.textContent = msg;

    if (type === "error") {
        el.className = "message error";
    } else {
        el.className = "message success";
    }

    // Show the toast
    el.classList.add("show");

    // Hide the toast after 3 seconds
    setTimeout(() => {
        el.classList.remove("show");
    }, 3000);
}

function displayReviews(reviews) {
    let tempHTML = "";
    
    // Loop through the reviews 
    for (let i = 0; i < reviews.length; i++) {

        let currentReview = reviews[i];

        // Formats date into (DD/MM/YYYY, HH:MM:SS AM/PM - EG 12/4/2026, 5:03:50 PM)
        const formattedDate = currentReview.lastUpdated
            ? new Date(currentReview.lastUpdated).toLocaleString("en-US", {
                month: "numeric",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
                second: "2-digit",
                hour12: true
            })
            : "Not available";


        // Stars
        let starsHTML = "";

        for (let j = 1; j <= 5; j++) {
            if (j <= currentReview.rating) {
                starsHTML += `<i class='bx bxs-star star active'></i>`;
            } else {
                starsHTML += `<i class='bx bx-star star'></i>`;
            }
        }

        tempHTML += `            
            <div class="card">
                <div class="card-heading">

                    <div class="card-top">

                        <a href="/review/update/index.html" class="edit-icon" id="editBtn${currentReview.id}" aria-label="Edit review">
                            <i class='bx bx-edit-alt'></i>
                        </a>
                    </div>

                    <h2>Review ID: ${currentReview.id}</h2>
                    <p>Product Name: ${currentReview.productName}</p>
                </div>

                <div>

                    <!-- Rating -->
                    <div class="rating-container">
                        <h3>Rating</h3>

                        <div class="rating">
                            <input type="number" name="rating" hidden value=${currentReview.rating}>

                            ${starsHTML}

                        </div>
                    </div>

                    <!-- Review text -->
                    <div class="review-content">
                        <h3>Review Text</h3>

                        <p class="review-text">
                            ${currentReview.text}
                        </p>

                    </div>

                    <!-- Card Footer -->
                    <div class="card-footer">

                        <div class="updated-info">
                            <i class='bx bx-calendar'></i>

                            <span>
                                Last updated:
                                ${formattedDate}
                            </span>
                        </div>
                        
                        <a href="/review/delete/index.html" class="delete-btn" id="deleteBtn" aria-label="Delete review">
                            <i class='bx bx-trash'></i>
                        </a>

                    </div>

                </div>

            </div>`
    }


    document.getElementById("cardContainer").innerHTML = tempHTML;

}

function filterReviews(reviews, memberId) {
    return reviews.filter(review => review.memberId == memberId);
}
