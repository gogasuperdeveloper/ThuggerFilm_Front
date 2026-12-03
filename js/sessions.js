const params = new URLSearchParams(window.location.search);
const movieId = Number(params.get("movie"));

const sessionsBox = document.getElementById("sessions");
const message = document.getElementById("message");
const movieTitle = document.getElementById("movie-title");
const logoutButton = document.getElementById("logout");

function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

function errorText(error) {
  try {
    const data = JSON.parse(error.message);
    return data.detail || error.message;
  } catch (parseError) {
    return error.message;
  }
}

function addText(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) {
    element.className = className;
  }
  parent.appendChild(element);
  return element;
}

function renderSession(session) {
  const card = document.createElement("div");
  card.className = "session-card";

  addText(card, "h2", new Date(session.starts_at).toLocaleString("uk-UA"));
  addText(card, "p", "Ціна: " + session.price + " грн");

  const link = addText(card, "a", "Обрати місця", "button-link");
  link.href = "seats.html?session=" + session.id;

  sessionsBox.appendChild(card);
}

async function loadSessions() {
  if (!movieId) {
    message.textContent = "Фільм не вказано";
    return;
  }
  try {
    const movie = await apiRequest("movies/" + movieId + "/");
    movieTitle.textContent = movie.title;

    const data = await apiRequest("sessions/");
    const all = Array.isArray(data) ? data : data.results;
    const sessions = all.filter(function (session) {
      return session.movie === movieId;
    });

    if (sessions.length === 0) {
      sessionsBox.textContent = "Для цього фільму поки немає сеансів.";
      return;
    }
    sessions.forEach(renderSession);
  } catch (error) {
    message.textContent = errorText(error);
  }
}

logoutButton.addEventListener("click", function () {
  clearTokens();
  window.location.href = "index.html";
});

loadSessions();