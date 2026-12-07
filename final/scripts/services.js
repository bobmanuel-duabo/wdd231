import { getSavedServices, saveServices } from "./storage.js";

const grid = document.querySelector("#services-grid");
const status = document.querySelector("#service-status");
const saveStatus = document.querySelector("#save-status");
const searchInput = document.querySelector("#service-search");
const categoryFilter = document.querySelector("#category-filter");
const savedFilter = document.querySelector("#saved-filter");
const filterForm = document.querySelector("#filter-form");
const retryButton = document.querySelector("#retry-button");

const dialog = document.querySelector("#service-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-content");
const closeDialog = document.querySelector("#close-dialog");

const categoryNames = {
    design: "Design",
    development: "Development",
    maintenance: "Maintenance"
};

let services = [];
let savedIds = getSavedServices();
let dialogTrigger = null;

const requestedCategory =
    new URLSearchParams(window.location.search).get("category");

if (Object.hasOwn(categoryNames, requestedCategory)) {
    categoryFilter.value = requestedCategory;
}

function addParagraph(parent, text, className = "") {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    if (className) {
        paragraph.className = className;
    }

    parent.append(paragraph);
}

function addDetail(list, label, value) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");

    term.textContent = label;
    description.textContent = value;

    list.append(term, description);
}

function createServiceCard(service) {
    const card = document.createElement("article");
    card.className = "card service-card";

    addParagraph(card, categoryNames[service.category], "eyebrow");

    const heading = document.createElement("h3");
    heading.textContent = service.name;
    card.append(heading);

    addParagraph(card, service.description);

    const details = document.createElement("dl");
    details.className = "service-facts";

    addDetail(details, "Suitable for", service.audience);
    addDetail(details, "Deliverable", service.deliverable);

    card.append(details);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "button";
    detailsButton.textContent = "View Details";
    detailsButton.setAttribute(
        "aria-label",
        `View details for ${service.name}`
    );
    detailsButton.addEventListener("click", () => {
        openServiceDialog(service, detailsButton);
    });

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "button button-outline";
    saveButton.dataset.saveId = service.id;

    updateSaveButton(saveButton, service);

    saveButton.addEventListener("click", () => {
        toggleSavedService(service, saveButton);
    });

    actions.append(detailsButton, saveButton);
    card.append(actions);

    return card;
}

function updateSaveButton(button, service) {
    const isSaved = savedIds.includes(service.id);

    button.textContent = isSaved ? "Saved" : "Save Service";
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute(
        "aria-label",
        `${isSaved ? "Remove saved service" : "Save service"}: ${service.name}`
    );
}

function toggleSavedService(service, button) {
    const wasSaved = savedIds.includes(service.id);

    savedIds = wasSaved
        ? savedIds.filter((id) => id !== service.id)
        : [...savedIds, service.id];

    const persisted = saveServices(savedIds);

    saveStatus.textContent = persisted
        ? `${service.name} ${wasSaved ? "removed from" : "added to"} saved services.`
        : "Your selection works for this visit, but browser storage is unavailable.";

    if (savedFilter.checked && wasSaved) {
        renderServices();
        savedFilter.focus();
    } else {
        updateSaveButton(button, service);
    }
}

function renderServices() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;

    const filtered = services.filter((service) => {
        const matchesCategory =
            category === "all" || service.category === category;

        const searchableText = [
            service.name,
            service.description,
            service.audience,
            service.deliverable,
            categoryNames[service.category]
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(query);

        const matchesSaved =
            !savedFilter.checked || savedIds.includes(service.id);

        return matchesCategory && matchesSearch && matchesSaved;
    });

    const fragment = document.createDocumentFragment();

    filtered.forEach((service) => {
        fragment.append(createServiceCard(service));
    });

    grid.replaceChildren(fragment);

    status.textContent = filtered.length
        ? `Showing ${filtered.length} of ${services.length} services.`
        : "No services match your filters. Try another search or reset the filters.";
}

function openServiceDialog(service, trigger) {
    dialogTrigger = trigger;
    dialogTitle.textContent = service.name;
    dialogContent.replaceChildren();

    addParagraph(
        dialogContent,
        categoryNames[service.category],
        "eyebrow"
    );

    addParagraph(dialogContent, service.details);

    const facts = document.createElement("dl");
    facts.className = "service-facts";

    addDetail(facts, "Suitable for", service.audience);
    addDetail(facts, "Deliverable", service.deliverable);
    addDetail(facts, "Pricing", "Request a project quote");

    dialogContent.append(facts);

    const heading = document.createElement("h3");
    heading.textContent = "What this service includes";

    const featureList = document.createElement("ul");

    service.features.forEach((feature) => {
        const item = document.createElement("li");
        item.textContent = feature;
        featureList.append(item);
    });

    dialogContent.append(heading, featureList);
    dialog.showModal();
}

function isValidService(service) {
    const textFields = [
        "id",
        "name",
        "category",
        "description",
        "audience",
        "deliverable",
        "details"
    ];

    return (
        service !== null &&
        typeof service === "object" &&
        textFields.every(
            (field) =>
                typeof service[field] === "string" &&
                service[field].trim().length > 0
        ) &&
        Object.hasOwn(categoryNames, service.category) &&
        Array.isArray(service.features) &&
        service.features.every((feature) => typeof feature === "string")
    );
}

async function loadServices() {
    retryButton.hidden = true;
    grid.setAttribute("aria-busy", "true");
    status.textContent = "Loading services…";

    try {
        const response = await fetch(
            new URL("../data/services.json", import.meta.url)
        );

        if (!response.ok) {
            throw new Error(`Service request failed: ${response.status}`);
        }

        const data = await response.json();

        if (
            !Array.isArray(data) ||
            !data.every(isValidService) ||
            new Set(data.map((service) => service.id)).size !== data.length
        ) {
            throw new Error("Service data has an invalid format.");
        }

        services = data;
        renderServices();
    } catch (error) {
        console.error("Unable to load services:", error);
        status.textContent =
            "We could not load the services. Please retry or visit the contact page.";
        retryButton.hidden = false;
    } finally {
        grid.setAttribute("aria-busy", "false");
    }
}

closeDialog.addEventListener("click", () => {
    dialog.close();
});

dialog.addEventListener("close", () => {
    if (dialogTrigger?.isConnected) {
        dialogTrigger.focus();
    }
});

filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
});

searchInput.addEventListener("input", () => {
    if (services.length) renderServices();
});

categoryFilter.addEventListener("change", () => {
    if (services.length) renderServices();
});

savedFilter.addEventListener("change", () => {
    if (services.length) renderServices();
});

filterForm.addEventListener("reset", () => {
    // Wait until the browser has restored the form controls.
    requestAnimationFrame(() => {
        if (services.length) renderServices();
    });
});

retryButton.addEventListener("click", loadServices);

loadServices();