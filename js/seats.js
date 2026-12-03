const params = new URLSearchParams(window.location.search);
const sessionId = Number(params.get("session"));

const seatsBox = document.getElementById("seats");
const message = document.getElementById("message");
const movieTitle = document.getElementById("movie-title");
const sessionInfo = document.getElementById("session-info");
const selectedInfo = document.getElementById("selected-info");
const bookButton = document.getElementById("book-button");
const logoutButton = document.getElementById("logout");

let selected = null;
let selectedButton = null;

function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

function goToLogin() {
  clearTokens();
  window.location.href = "login.html";
}

function errorText(error) {
  try {
    const data = JSON.parse(error.message);
    if (data.detail) {
      return data.detail;
    }
    return Object.values(data).join(" ");
  } catch (parseError) {
    return error.message;
  }
}

function handleError(error) {
  if (error.message.indexOf("token_not_valid") !== -1) {
    goToLogin();
    return;
  }
  message.textContent = errorText(error);
}

function selectSeat(button, row, seat) {
  if (selectedButton) {
    selectedButton.classList.remove("selected");
  }
  selectedButton = button;
  selected = { row: row, seat: seat };
  button.classList.add("selected");
  selectedInfo.textContent = "Ряд " + row + ", місце " + seat;
  bookButton.disabled = false;
}

function renderSeats(layout) {
  const taken = new Set(
    layout.taken.map(function (item) {
      return item.row + "-" + item.seat;
    })
  );

  seatsBox.textContent = "";
  for (let row = 1; row <= layout.rows; row++) {
    const rowBox = document.createElement("div");
    rowBox.className = "seat-row";

    const label = document.createElement("span");
    label.className = "row-label";
    label.textContent = row;
    rowBox.appendChild(label);

    for (let seat = 1; seat <= layout.seats_per_row; seat++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "seat";
      button.textContent = seat;
      if (taken.has(row + "-" + seat)) {
        button.classList.add("taken");
        button.disabled = true;
      } else {
        button.addEventListener("click", function () {
          selectSeat(button, row, seat);
        });
      }
      rowBox.appendChild(button);
    }
    seatsBox.appendChild(rowBox);
  }
}

async function loadPage() {
  try {
    const session = await apiRequest("sessions/" + sessionId + "/");
    const movie = await apiRequest("movies/" + session.movie + "/");
    movieTitle.textContent = movie.title;
    sessionInfo.textContent =
      new Date(session.starts_at).toLocaleString("uk-UA") +
      " · " +
      session.price +
      " грн";

    const layout = await apiRequest("sessions/" + sessionId + "/seats/");
    renderSeats(layout);
  } catch (error) {
    handleError(error);
  }
}

async function book() {
  message.textContent = "";
  try {
    const booking = await apiRequest("bookings/", "POST", {
      session: sessionId,
      row: selected.row,
      seat: selected.seat,
    });
    window.location.href = "pay.html?booking=" + booking.id;
  } catch (error) {
    handleError(error);
    await loadPage();
    selected = null;
    selectedButton = null;
    selectedInfo.textContent = "Оберіть місце";
    bookButton.disabled = true;
  }
}

bookButton.addEventListener("click", book);

logoutButton.addEventListener("click", function () {
  clearTokens();
  window.location.href = "index.html";
});

if (!sessionId) {
  message.textContent = "Сеанс не вказано";
} else if (!localStorage.getItem("access")) {
  window.location.href = "login.html";
} else {
  loadPage();
}
