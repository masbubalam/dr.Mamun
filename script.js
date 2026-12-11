(() => {
  "use strict";

  // Replace this sample WhatsApp destination with the clinic's verified number.
  // Use digits only, including the country code (no + sign or spaces).
  const SITE_CONFIG = {
    whatsappPhone: "919999999999",
    clinicName: "Dr. Mamun's ENT Clinic"
  };

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#site-nav");
  const form = document.querySelector("#booking-form");
  const dateInput = document.querySelector("#preferred-date");
  const phoneInput = document.querySelector("#patient-phone");
  const formError = document.querySelector("#form-error");
  const dialog = document.querySelector("#booking-dialog");
  const summary = document.querySelector("#booking-summary");
  let pendingWhatsAppUrl = "";

  const todayLocal = () => {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  };

  dateInput.min = todayLocal();
  document.querySelector("#current-year").textContent = new Date().getFullYear();

  const closeMenu = () => {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    nav.classList.toggle("is-open", !isOpen);
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });

  const makeWhatsAppUrl = (message) => {
    const phone = SITE_CONFIG.whatsappPhone.replace(/\D/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  document.querySelectorAll("[data-whatsapp='consult']").forEach((link) => {
    link.href = makeWhatsAppUrl(`Hello, I'd like to ask about an ENT consultation at ${SITE_CONFIG.clinicName}. Please let me know how I can book an appointment.`);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  document.querySelectorAll("[data-treatment]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector("#treatment").value = button.dataset.treatment;
      document.querySelector("#appointment").scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => document.querySelector("#patient-name").focus({ preventScroll: true }), 500);
    });
  });

  const normalizePhone = (value) => value.replace(/[\s().-]/g, "");
  const isValidPhone = (value) => {
    const cleaned = normalizePhone(value);
    return /^\+?\d{7,15}$/.test(cleaned);
  };

  const readableDate = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(year, month - 1, day));
  };

  const addSummaryRow = (label, value, className = "") => {
    const row = document.createElement("div");
    row.className = `summary-row ${className}`.trim();
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value;
    row.append(term, detail);
    summary.append(row);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.textContent = "";
    dateInput.min = todayLocal();

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const treatment = String(data.get("treatment") || "");
    const date = String(data.get("date") || "");
    const time = String(data.get("time") || "");
    const message = String(data.get("message") || "").trim();

    if (!name || !phone || !treatment || !date || !time) {
      formError.textContent = "Please complete all required fields.";
      const firstMissing = [...form.querySelectorAll("[required]")].find((field) => !field.value.trim());
      firstMissing?.focus();
      return;
    }
    if (!isValidPhone(phone)) {
      formError.textContent = "Enter a valid mobile number with 7 to 15 digits. You can include a country code.";
      phoneInput.focus();
      return;
    }
    if (date < todayLocal()) {
      formError.textContent = "Choose today or a future date for your appointment.";
      dateInput.focus();
      return;
    }

    const bookingLines = [
      `Hello, I'd like to request an appointment at ${SITE_CONFIG.clinicName}.`,
      "",
      `Patient name: ${name}`,
      `Mobile number: ${phone}`,
      `Treatment: ${treatment}`,
      `Preferred date: ${readableDate(date)}`,
      `Preferred time: ${time}`,
      ...(message ? [`Additional message: ${message}`] : []),
      "",
      "This is an appointment request; please confirm availability."
    ];
    pendingWhatsAppUrl = makeWhatsAppUrl(bookingLines.join("\n"));

    summary.replaceChildren();
    addSummaryRow("Patient", name);
    addSummaryRow("Mobile", phone);
    addSummaryRow("Treatment", treatment);
    addSummaryRow("Preferred date", readableDate(date));
    addSummaryRow("Preferred time", time);
    if (message) addSummaryRow("Message", message, "message-row");

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      const proceed = window.confirm("Review your appointment request and continue to WhatsApp?");
      if (proceed) window.open(pendingWhatsAppUrl, "_blank", "noopener,noreferrer");
    }
  });

  document.querySelector("#edit-request").addEventListener("click", () => dialog.close());

  document.querySelector("#send-request").addEventListener("click", () => {
    if (pendingWhatsAppUrl) {
      window.open(pendingWhatsAppUrl, "_blank", "noopener,noreferrer");
    }
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
