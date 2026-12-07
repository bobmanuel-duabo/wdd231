const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#primary-nav");
const currentYear = document.querySelector("#currentyear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

if (menuButton && navigation) {
    const desktopView = window.matchMedia("(min-width: 800px)");

    function setMenuState(open) {
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute(
            "aria-label",
            open ? "Close navigation menu" : "Open navigation menu"
        );

        menuButton.querySelector("span").textContent = open ? "✕" : "☰";
        navigation.hidden = !desktopView.matches && !open;
    }

    function updateNavigation() {
        const focusWasInsideNavigation =
            navigation.contains(document.activeElement);

        menuButton.hidden = desktopView.matches;
        setMenuState(false);

        if (!desktopView.matches && focusWasInsideNavigation) {
            menuButton.focus();
        }
    }

    menuButton.addEventListener("click", () => {
        const isOpen =
            menuButton.getAttribute("aria-expanded") === "true";

        setMenuState(!isOpen);
    });

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            !desktopView.matches &&
            menuButton.getAttribute("aria-expanded") === "true"
        ) {
            setMenuState(false);
            menuButton.focus();
        }
    });

    desktopView.addEventListener("change", updateNavigation);
    updateNavigation();
}