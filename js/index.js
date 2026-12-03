const welcome = document.getElementById("welcome");
const moviesBox = document.getElementById("movies");
const logoutButton = document.getElementById("logout");
const loginLink = document.getElementById("login-link");
const registerLink = document.getElementById("register-link");
const ticketsLink = document.getElementById("tickets-link");
const verifyLink = document.getElementById("verify-link");

logoutButton.style.display = "none";
ticketsLink.style.display = "none";
verifyLink.style.display = "none";

function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

function showLoggedIn() {
  logoutButton.style.display = "";
  ticketsLink.style.display = "";
  loginLink.style.display = "none";
  registerLink.style.display = "none";
}

function renderMovies(movies) {
  moviesBox.textContent = "";
  if (movies.length === 0) {
    moviesBox.textContent = "Фільмів поки немає.";
    return;
  }
  movies.forEach(function (movie) {
    const card = document.createElement("div");
    card.className = "movie-card";
    const poster = document.createElement("img");
    poster.src = movie.poster_url;
    poster.alt = movie.title;
    const overlay = document.createElement("div");
    overlay.className = "movie-overlay";
    const overlayTitle = document.createElement("strong");
    overlayTitle.textContent = movie.title;
    const overlayMeta = document.createElement("span");
    overlayMeta.className = "movie-meta";
    overlayMeta.textContent = movie.duration + " хв, " + movie.release_date;
    const overlayText = document.createElement("span");
    overlayText.textContent = movie.description;
    overlay.append(overlayTitle, overlayMeta, overlayText);
    const posterBox = document.createElement("div");
    posterBox.className = "poster-box";
    posterBox.append(poster, overlay);
    const title = document.createElement("h2");
    title.textContent = movie.title;
    const info = document.createElement("p");
    info.textContent = movie.duration + " хв, " + movie.release_date;
    const buy = document.createElement("a");
    buy.className = "button-link";
    buy.textContent = "Купити квиток";
    buy.href = "sessions.html?movie=" + movie.id;
    buy.style.display = "inline-block";
    buy.style.marginTop = "10px";
    card.append(posterBox, title, info, buy);
    moviesBox.appendChild(card);
  });
}

function loadMovies() {
  apiRequest("movies/")
    .then(renderMovies)
    .catch(function () {
      moviesBox.textContent = "Не вдалося завантажити афішу.";
    });
}

logoutButton.addEventListener("click", function () {
  clearTokens();
  window.location.href = "index.html";
});

if (localStorage.getItem("access")) {
  apiRequest("auth/me/")
    .then(function (user) {
      welcome.textContent = "Привіт, " + user.username + "!";
      showLoggedIn();
      if (user.is_staff) {
        verifyLink.style.display = "";
      }
    })
    .catch(clearTokens)
    .finally(loadMovies);
} else {
  loadMovies();
}