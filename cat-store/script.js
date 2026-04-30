// ── 1. DATA — an array of cat objects ──────────────────────────
const cats = [
  { name: "Whiskers", breed: "Maine Coon",        age: 3, emoji: "🐱" },
  { name: "Tiger",    breed: "Siamese",           age: 5, emoji: "🐯" },
  { name: "Luna",     breed: "Persian",           age: 2, emoji: "🌙" },
  { name: "Leo",      breed: "Bengal",            age: 6, emoji: "🦁" },
];


// ── 2. FUNCTION — create one card element from a cat object ─────
function createCard(cat) {
  const card = document.createElement("article");
  card.classList.add("cat-card");

  card.innerHTML = `
    <div class="emoji">${cat.emoji}</div>
    <h2>${cat.name}</h2>
    <p>${cat.breed}</p>
    <p>${cat.age} years old</p>
  `;

  return card;
}


// ── 3. FUNCTION — render an array of cats onto the page ─────────
function renderCats(catsToShow) {
  const grid = document.getElementById("catGrid");
  const countText = document.getElementById("countText");

  grid.innerHTML = "";
  countText.textContent = `Showing ${catsToShow.length} cat(s)`;

  if (catsToShow.length === 0) {
    grid.innerHTML = "<p class='no-results'>No cats found 😿</p>";
    return;
  }

  catsToShow.forEach(function(cat) {
    const card = createCard(cat);
    grid.appendChild(card);
  });
}


// ── 4. FUNCTION — filter cats based on search input ─────────────
function handleSearch() {
  const searchTerm = document
    .getElementById("searchInput")
    .value.toLowerCase();

  const filtered = cats.filter(function(cat) {
    return (
      cat.name.toLowerCase().includes(searchTerm) ||
      cat.breed.toLowerCase().includes(searchTerm)
    );
  });

  renderCats(filtered);
}


// ── 5. FUNCTION — validate one field ───────────────────────────
function validateField(inputId, errorId, condition) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);

  if (condition) {
    input.classList.remove("invalid");
    error.classList.remove("visible");
    return true;
  } else {
    input.classList.add("invalid");
    error.classList.add("visible");
    return false;
  }
}


// ── 6. FUNCTION — handle the add cat form submission ────────────
function handleAddCat(event) {
  event.preventDefault();

  // Read values from the form
  const name  = document.getElementById("catName").value.trim();
  const breed = document.getElementById("catBreed").value.trim();
  const age   = document.getElementById("catAge").value.trim();
  const emoji = document.getElementById("catEmoji").value.trim();

  // Validate all fields — all must pass
  const nameValid  = validateField("catName",  "nameError",  name !== "");
  const breedValid = validateField("catBreed", "breedError", breed !== "");
  const ageValid   = validateField("catAge",   "ageError",   age !== "" && Number(age) >= 0);
  const emojiValid = validateField("catEmoji", "emojiError", emoji !== "");

  // Stop here if anything is invalid
  if (!nameValid || !breedValid || !ageValid || !emojiValid) {
    return;
  }

  // Build the new cat object
  const newCat = {
    name:  name,
    breed: breed,
    age:   Number(age),
    emoji: emoji,
  };

  // Add to the array
  cats.push(newCat);

  // Re-render the grid so the new cat appears
  renderCats(cats);

  // Clear the form
  document.getElementById("addCatForm").reset();

  // Clear any leftover error states
  ["catName", "catBreed", "catAge", "catEmoji"].forEach(function(id) {
    document.getElementById(id).classList.remove("invalid");
  });
}


// ── 7. EVENT LISTENERS ──────────────────────────────────────────
document.getElementById("searchInput")
  .addEventListener("input", handleSearch);

document.getElementById("addCatForm")
  .addEventListener("submit", handleAddCat);


// ── 8. INITIAL RENDER ───────────────────────────────────────────
renderCats(cats);