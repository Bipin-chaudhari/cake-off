// your code here
document.addEventListener("DOMContentLoaded", () => {
    const baseUrl = "http://localhost:3000/cakes";

    // DOM elements
    const cakeName = document.querySelector("#cake-name");
    const cakeImage = document.querySelector("#cake-image");
    const cakeDescription = document.querySelector("#cake-description");
    const cakeList = document.querySelector("#cake-list");
    const reviewList = document.querySelector("#review-list");
    const reviewForm = document.querySelector("#review-form");
    const descriptionForm = document.querySelector("#description-form");

    let currentCake = null; // tracking which cake is displayed

    // Fetching and rendering the first cake
    fetch(`${baseUrl}/1`)
        .then(res => res.json())
        .then(cake => renderCake(cake));

    // Fetching all cakes for nav
    fetch(baseUrl)
        .then(res => res.json())
        .then(cakes => {
            cakeList.innerHTML = ""; // clear placeholder li's
            cakes.forEach(cake => {
                const li = document.createElement("li");
                li.textContent = cake.name;
                li.style.cursor = "pointer";
                li.addEventListener("click", () => renderCake(cake));
                cakeList.appendChild(li);
            });
        });

    // Rendering cake details
    function renderCake(cake) {
        currentCake = cake;

        cakeName.textContent = cake.name;
        cakeImage.src = cake.image_url;
        cakeImage.alt = cake.name;
        cakeDescription.textContent = cake.description;

        reviewList.innerHTML = "";
        cake.reviews.forEach(review => renderReview(review));
    }

    // Render a single review
    function renderReview(review) {
        const li = document.createElement("li");
        li.textContent = review;

        // removing review when clicked
        li.addEventListener("click", () => li.remove());

        reviewList.appendChild(li);
    }

    // Handling new review submission
    reviewForm.addEventListener("submit", e => {
        e.preventDefault();
        const newReview = e.target.review.value.trim();

        if (newReview && currentCake) {
            // Adding to DOM immediately
            renderReview(newReview);

            // Updating on server (PATCH with updated reviews)
            const updatedReviews = [...currentCake.reviews, newReview];

            fetch(`${baseUrl}/${currentCake.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reviews: updatedReviews })
            })
                .then(res => res.json())
                .then(updatedCake => {
                    currentCake = updatedCake; // update local copy
                });

            reviewForm.reset();
        }
    });

    // Handling description update
    descriptionForm.addEventListener("submit", e => {
        e.preventDefault();
        const newDescription = e.target.description.value.trim();

        if (newDescription && currentCake) {
            cakeDescription.textContent = newDescription; // update DOM

            // Updating on server
            fetch(`${baseUrl}/${currentCake.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ description: newDescription })
            })
                .then(res => res.json())
                .then(updatedCake => {
                    currentCake = updatedCake; // keep local copy in sync
                });

            descriptionForm.reset();
        }
    });
});
