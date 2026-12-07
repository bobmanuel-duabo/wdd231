const parameters = new URLSearchParams(window.location.search);

const details = document.querySelector("#inquiry-details");
const title = document.querySelector("#confirmation-title");
const message = document.querySelector("#confirmation-message");

const serviceNames = {
    design: "Website Design",
    development: "Web Development",
    maintenance: "Website Maintenance",
    guidance: "Help Choosing a Service"
};

function getValue(key, maximumLength) {
    return (parameters.get(key) ?? "").trim().slice(0, maximumLength);
}

const inquiry = {
    name: getValue("name", 100),
    email: getValue("email", 150),
    phone: getValue("phone", 30),
    organization: getValue("organization", 150),
    service: getValue("service", 30),
    message: getValue("message", 2000)
};

function addDetail(label, value) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");

    term.textContent = label;
    description.textContent = value || "Not provided";

    details.append(term, description);
}

const emailCheck = document.createElement("input");
emailCheck.type = "email";
emailCheck.required = true;
emailCheck.value = inquiry.email;

const hasValidDetails =
    inquiry.name.length > 0 &&
    emailCheck.checkValidity() &&
    Object.hasOwn(serviceNames, inquiry.service) &&
    inquiry.message.length >= 20;

if (hasValidDetails) {
    title.textContent = "Thank you!";
    message.textContent =
        `Thank you, ${inquiry.name}. Here is a review of the project details you entered.`;

    addDetail("Full Name", inquiry.name);
    addDetail("Email Address", inquiry.email);
    addDetail("Phone Number", inquiry.phone);
    addDetail("Business or Organization", inquiry.organization);
    addDetail("Service Interest", serviceNames[inquiry.service]);
    addDetail("Project Details", inquiry.message);
} else {
    title.textContent = "Complete Your Inquiry";
    message.textContent =
        "No complete, valid inquiry was found. Please return to the contact form.";

    addDetail(
        "Next Step",
        "Enter your name, a valid email, a service interest, and project details."
    );
}