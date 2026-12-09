// TODO: Implement the code to delete a review and its associated comments
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // When a form is submitted
    document.getElementById('deleteReviewForm').addEventListener('submit', async (e) => {
        // Prevent reloading
		e.preventDefault();
        
        // Get form data
        let reviewId = document.getElementById('reviewId').value;

        let data = {
            reviewId: reviewId
        }

        // Call function to delete review
        await deleteReview(data, token)

    })

});

async function deleteReview(data, token) {
    try {
		const url = "/api/review";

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
        	// Show error message
        	showToast(result.error || "Failed to delete review.", "error");

		} else {
			// Show success message
 	       	showToast("Review deleted successfully!", "success");
		}

        
		// Clear form
        document.getElementById("deleteReviewForm").reset();

    } catch (err) {
        console.error("Error deleting review:", err);
        showToast("Something went wrong. Please try again.", "error");
    }
}


function logout() {
	localStorage.clear();
	window.location.href = "/auth/login";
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