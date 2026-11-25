// Footer dates
document.querySelector("#currentyear").textContent =
    new Date().getFullYear();

document.querySelector("#lastModified").textContent =
    `Last Modification: ${document.lastModified}`;

// Record when the form loaded.
document.querySelector("#timestamp").value =
    new Date().toISOString();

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

// Open each membership's modal.
document.querySelectorAll("[data-dialog]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();

        const dialog = document.getElementById(link.dataset.dialog);
        dialog.showModal();
    });
});

// Close the modal using its Close button.
// The native dialog also supports the Escape key.
document.querySelectorAll(".close-dialog").forEach((button) => {
    button.addEventListener("click", () => {
        button.closest("dialog").close();
    });
});