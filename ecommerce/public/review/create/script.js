// TODO: Implement the necessary code for create review functionality

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

	// When form is submitted
	document.getElementById("createReviewForm").addEventListener('submit', async (e) => {
		// Prevent reloading
		e.preventDefault();

		// Get form data 
		const productId = document.getElementById("productId").value;
		const rating = document.getElementById("rating").value;
		const text = document.getElementById("reviewText").value;
		
		// Get token
		const token = localStorage.getItem("token");

		const data = {
			productId: productId, 
			rating: rating, 
			text: text
		};

		// Call function to create review
		await createReview(data, token);

	})

});

// Ratings 
const allStar = document.querySelectorAll('.rating .star')
const ratingValue = document.querySelector('.rating input')

allStar.forEach((item, id)=> {
	item.addEventListener('click', function () {
		let click = 0
        // Since index starts from 0
		ratingValue.value = id + 1

		allStar.forEach(i=> {
            // Reset all the stars
			i.classList.replace('bxs-star', 'bx-star')
			i.classList.remove('active')
		})

		for(let i = 0; i < allStar.length; i++) {
			if(i <= id) {
                // If i is less than or equal to id, change to the filled in star and add active class
				allStar[i].classList.replace('bx-star', 'bxs-star')
				allStar[i].classList.add('active')
			}
		}

	})
})

// Calls route to create review
async function createReview(data, token) {

	try {
		const url = "/api/review";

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
        	showToast(result.error || "Failed to create review.", "error");

		} else {
			// Show success message
 	       	showToast("Review created successfully!", "success");
		}

		// Clear form
        document.getElementById("createReviewForm").reset();

		// Reset stars
		document.querySelectorAll(".rating .star").forEach(star => {
            star.classList.replace("bxs-star", "bx-star");
            star.classList.remove("active");
        });

	} catch (err) {
        console.error("Error creating review:", err);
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