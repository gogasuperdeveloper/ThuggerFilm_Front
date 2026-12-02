const logoutButton = document.getElementById("logout");
const loginLink = document.getElementById("login-link");
const registerLink = document.getElementById("register-link");
const welcome = document.getElementById("welcome");
const moviesBox = document.getElementById("movies");

logoutButton.style.display = "none";

function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

function showLoggedIn() {
  logoutButton.style.display = "inline-block";
  loginLink.style.display = "none";
  registerLink.style.display = "none";
}

function renderMovies(movies) {
  moviesBox.innerHTML = "";
  movies.forEach((movie) => {
    const card = document.createElement("div");
    card.className = "movie-card";

    const poster = document.createElement("img");
    poster.src = movie.poster_url;
    poster.alt = movie.title;

    const title = document.createElement("h2");
    title.textContent = movie.title;

    const info = document.createElement("p");
    info.textContent = `${movie.duration} хв, ${movie.release_date}`;

    const description = document.createElement("p");
    description.textContent = movie.description;

    card.append(poster, title, info, description);
    moviesBox.appendChild(card);
  });
}

function loadMovies() {
  return apiRequest("movies/")
    .then((data) => renderMovies(Array.isArray(data) ? data : data.results))
    .catch(() => {
      moviesBox.textContent = "Не вдалося завантажити фільми.";
    });
}

logoutButton.addEventListener("click", () => {
  clearTokens();
  window.location.href = "index.html";
});

if (localStorage.getItem("access")) {
  apiRequest("auth/me/")
    .then((user) => {
      welcome.textContent = `Привіт, ${user.username}!`;
      showLoggedIn();
    })
    .catch(clearTokens)
    .finally(loadMovies);
} else {
  loadMovies();
}