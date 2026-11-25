import { places } from "../data/places.mjs";

const cards = document.querySelector("#discover-cards");
const status = document.querySelector("#discover-status");
const visitMessage = document.querySelector("#visit-message");

// Footer dates
document.querySelector("#currentyear").textContent =
    new Date().getFullYear();

document.querySelector("#lastModified").textContent =
    `Last Modification: ${document.lastModified}`;

// Mobile navigation
const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#primary-nav");

menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    menuButton.textContent = isOpen ? "✕" : "☰";
});

// Returning-visitor message
function displayVisitMessage() {
    const now = Date.now();
    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    try {
        const storedVisit = localStorage.getItem(
            "port-harcourt-discover-last-visit"
        );

        const lastVisit = Number(storedVisit);

        if (
            storedVisit === null ||
            !Number.isFinite(lastVisit) ||
            lastVisit <= 0 ||
            lastVisit > now
        ) {
            visitMessage.textContent =
                "Welcome! Let us know if you have any questions.";
        } else {
            const elapsed = now - lastVisit;

            if (elapsed < millisecondsPerDay) {
                visitMessage.textContent =
                    "Back so soon! Awesome!";
            } else {
                const days = Math.floor(elapsed / millisecondsPerDay);

                visitMessage.textContent =
                    `You last visited ${days} ${days === 1 ? "day" : "days"} ago.`;
            }
        }

        localStorage.setItem(
            "port-harcourt-discover-last-visit",
            String(now)
        );
    } catch {
        visitMessage.textContent =
            "Welcome! Let us know if you have any questions.";
    }
}

// Learn More dialog
const placeDialog = document.querySelector("#place-dialog");
const dialogTitle = document.querySelector("#place-dialog-title");
const dialogDescription = document.querySelector(
    "#place-dialog-description"
);
const mapLink = document.querySelector("#place-map-link");

document.querySelector("#close-place-dialog")
    .addEventListener("click", () => {
        placeDialog.close();
    });

function showPlaceDetails(place) {
    dialogTitle.textContent = place.name;
    dialogDescription.textContent = place.details;

    const location = encodeURIComponent(
        `${place.name}, ${place.address}`
    );

    mapLink.href =
        `https://www.google.com/maps/search/?api=1&query=${location}`;

    placeDialog.showModal();
}

// Build the eight cards
function displayPlaces() {
    cards.replaceChildren();

    places.forEach((place, index) => {
        const card = document.createElement("article");
        card.classList.add("discover-card");

        const title = document.createElement("h2");
        title.textContent = place.name;

        const figure = document.createElement("figure");
        const image = document.createElement("img");

        image.src = `images/${place.image}`;
        image.alt = place.alt;
        image.width = 300;
        image.height = 200;
        image.loading = index === 0 ? "eager" : "lazy";
        image.decoding = "async";

        figure.appendChild(image);

        const address = document.createElement("address");
        address.textContent = place.address;

        const description = document.createElement("p");
        description.textContent = place.description;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Learn More";
        button.setAttribute(
            "aria-label",
            `Learn more about ${place.name}`
        );
        button.setAttribute("aria-haspopup", "dialog");

        button.addEventListener("click", () => {
            showPlaceDetails(place);
        });

        card.append(
            title,
            figure,
            address,
            description,
            button
        );

        cards.appendChild(card);
    });

    status.textContent = "";
}

displayVisitMessage();
displayPlaces();