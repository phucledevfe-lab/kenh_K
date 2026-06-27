const body = document.body;
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const sidebarCollapse = document.getElementById("sidebarCollapse");
const searchInput = document.querySelector(".admin-search input");
const themeButtons = document.querySelectorAll("[data-theme-value]");
const savedTheme = localStorage.getItem("kenhk-admin-theme") || "light";
const desktopSidebarQuery = window.matchMedia("(min-width: 981px)");
const savedSidebarState = localStorage.getItem("kenhk-admin-sidebar");

const closeSidebar = () => {
    body.classList.remove("sidebar-open");
};

const setSidebarCollapsed = (collapsed) => {
    body.classList.toggle("sidebar-collapsed", collapsed && desktopSidebarQuery.matches);
    if (desktopSidebarQuery.matches) {
        localStorage.setItem("kenhk-admin-sidebar", collapsed ? "collapsed" : "expanded");
    }
    sidebarToggle?.setAttribute("aria-expanded", String(!collapsed));
    sidebarCollapse?.setAttribute("aria-expanded", String(!collapsed));
};

const syncSidebarMode = () => {
    closeSidebar();
    setSidebarCollapsed(localStorage.getItem("kenhk-admin-sidebar") === "collapsed");
};

const setTheme = (theme) => {
    const isDark = theme === "dark";
    body.classList.toggle("theme-dark", isDark);
    body.classList.toggle("theme-light", !isDark);
    themeButtons.forEach((button) => {
        button.classList.toggle("active", button.dataset.themeValue === theme);
    });
    localStorage.setItem("kenhk-admin-theme", theme);
};

setTheme(savedTheme);
setSidebarCollapsed(savedSidebarState === "collapsed");

themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        setTheme(button.dataset.themeValue);
    });
});

sidebarToggle?.addEventListener("click", () => {
    if (desktopSidebarQuery.matches) {
        setSidebarCollapsed(!body.classList.contains("sidebar-collapsed"));
        return;
    }
    body.classList.add("sidebar-open");
});

sidebarBackdrop?.addEventListener("click", closeSidebar);
sidebarCollapse?.addEventListener("click", () => {
    if (desktopSidebarQuery.matches) {
        setSidebarCollapsed(!body.classList.contains("sidebar-collapsed"));
        return;
    }
    closeSidebar();
});

desktopSidebarQuery.addEventListener("change", syncSidebarMode);

document.querySelectorAll(".theme-option").forEach((option) => {
    option.addEventListener("click", () => {
        document.querySelectorAll(".theme-option").forEach((item) => {
            item.classList.remove("selected");
            item.querySelector("small")?.remove();
        });
        option.classList.add("selected");
        if (!option.querySelector("small")) {
            const status = document.createElement("small");
            status.textContent = "Đang sử dụng";
            option.append(status);
        }
    });
});

document.querySelectorAll(".segmented-control").forEach((control) => {
    control.addEventListener("click", (event) => {
        const button = event.target.closest(".segment");
        if (!button) return;
        control.querySelectorAll(".segment").forEach((segment) => segment.classList.remove("active"));
        button.classList.add("active");
    });
});

document.querySelectorAll(".switch").forEach((toggle) => {
    toggle.addEventListener("click", () => {
        toggle.classList.toggle("is-on");
        const label = toggle.parentElement?.querySelector("small");
        if (label) label.textContent = toggle.classList.contains("is-on") ? "Bật" : "Tắt";
    });
});

document.querySelectorAll(".tab-button").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".tab-button").forEach((tab) => tab.classList.remove("active"));
        button.classList.add("active");
    });
});

document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "/") {
        event.preventDefault();
        searchInput?.focus();
    }
    if (event.key === "Escape") closeSidebar();
});
