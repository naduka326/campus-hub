// Lets the CSS know JavaScript is running, so the mobile menu can be collapsed
document.documentElement.classList.add("js");

// ---------- Mobile navigation ----------
const menuBtn = document.getElementById("menu-btn");
const nav = document.getElementById("main-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "Close" : "Menu";
}

menuBtn.addEventListener("click", function () {
  setMenu(!nav.classList.contains("open"));
});

nav.addEventListener("click", function (e) {
  if (e.target.tagName === "A") setMenu(false);
});

// Close the menu with the Escape key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menuBtn.focus();
  }
});

// Close the menu when tapping outside the header
document.addEventListener("click", function (e) {
  if (!e.target.closest(".site-header")) setMenu(false);
});

// ---------- Feature 1: search and category filter ----------
const cards = document.querySelectorAll("#events .card");
const filterButtons = document.querySelectorAll(".filter");
const searchInput = document.getElementById("search");
const resultCount = document.getElementById("result-count");
let currentCategory = "all";

function filterEvents() {
  const term = searchInput.value.trim().toLowerCase();
  let visible = 0;

  cards.forEach(function (card) {
    const matchesCategory = currentCategory === "all" || card.dataset.category === currentCategory;
    const matchesSearch = card.dataset.title.toLowerCase().includes(term);
    card.hidden = !(matchesCategory && matchesSearch);
    if (!card.hidden) visible++;
  });

  resultCount.textContent = visible === 0
    ? "No events found. Try another word or category."
    : "Showing " + visible + " of " + cards.length + " events";
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentCategory = button.dataset.filter;
    filterButtons.forEach(function (b) {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", b === button);
    });
    filterEvents();
  });
});

searchInput.addEventListener("input", filterEvents);

// ---------- Feature 2: event details popup ----------
const dialog = document.getElementById("event-dialog");
const eventSelect = document.getElementById("event");
let selectedEvent = "";

document.querySelectorAll(".details-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    const card = button.closest(".card");
    selectedEvent = card.dataset.title;
    document.getElementById("dialog-title").textContent = selectedEvent;
    document.getElementById("dialog-meta").textContent =
      card.querySelector("time").textContent + " at " + card.dataset.venue;
    document.getElementById("dialog-details").textContent = card.dataset.details;
    dialog.showModal();
  });
});

document.getElementById("dialog-close").addEventListener("click", function () {
  dialog.close();
});

document.getElementById("dialog-register").addEventListener("click", function () {
  dialog.close();
  eventSelect.value = selectedEvent;
  document.getElementById("register").scrollIntoView();
  document.getElementById("name").focus({ preventScroll: true });
});

// ---------- Feature 3: registration form validation ----------
const form = document.getElementById("register-form");
const success = document.getElementById("form-success");

// Fill the dropdown from the event cards, so the two always match
cards.forEach(function (card) {
  eventSelect.add(new Option(card.dataset.title, card.dataset.title));
});

function showError(input, message) {
  document.getElementById(input.id + "-error").textContent = message;
  input.setAttribute("aria-invalid", message !== "");
  return message === "";
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  success.textContent = "";

  const name = document.getElementById("name");
  const email = document.getElementById("email");
  const seats = document.getElementById("seats");
  const seatNumber = Number(seats.value);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const results = [
    showError(name, name.value.trim().length < 3 ? "Enter your name (at least 3 characters)." : ""),
    showError(email, emailPattern.test(email.value.trim()) ? "" : "Enter an email like name@example.com."),
    showError(eventSelect, eventSelect.value === "" ? "Choose an event." : ""),
    showError(seats, Number.isInteger(seatNumber) && seatNumber >= 1 && seatNumber <= 3 ? "" : "Enter a whole number from 1 to 3.")
  ];

  if (results.includes(false)) {
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  success.textContent = "Thank you, " + name.value.trim() + ". Demo registration for " +
    eventSelect.value + " (" + seatNumber + " seat(s)) is complete.";
  form.reset();
});

// ---------- Feature 4: saved events counter ----------
const savedCount = document.getElementById("saved-count");

document.querySelectorAll(".save-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    const saved = button.classList.toggle("saved");
    button.textContent = saved ? "Saved" : "Save";
    button.setAttribute("aria-pressed", saved);
    savedCount.textContent = document.querySelectorAll(".save-btn.saved").length;
  });
});

filterEvents();
