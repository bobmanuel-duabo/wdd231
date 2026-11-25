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

// Read submitted form values.
const parameters = new URLSearchParams(window.location.search);

const fields = [
    "first",
    "last",
    "email",
    "phone",
    "organization"
];

fields.forEach((field) => {
    const value = parameters.get(field);

    document.querySelector(`#summary-${field}`).textContent =
        value && value.trim() ? value : "Not provided";
});

// Format the timestamp from the hidden form field.
const timestamp = parameters.get("timestamp");
const loadedDate = timestamp ? new Date(timestamp) : null;

const validDate =
    loadedDate !== null && !Number.isNaN(loadedDate.getTime());

document.querySelector("#summary-timestamp").textContent =
    validDate
        ? loadedDate.toLocaleString("en-GB", {
            timeZone: "Africa/Lagos",
            dateStyle: "long",
            timeStyle: "short"
        }) + " (West Africa Time)"
        : "Not provided";

// Handle visits that do not contain complete form information.
const hasRequiredDetails = fields.every((field) => {
    const value = parameters.get(field);
    return value !== null && value.trim() !== "";
});

if (!hasRequiredDetails || !validDate) {
    document.querySelector("#confirmation-message").textContent =
        "Complete application details were not found. Please return to the Join page and complete the form.";
}