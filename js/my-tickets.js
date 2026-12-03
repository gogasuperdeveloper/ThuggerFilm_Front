const ticketsBox = document.getElementById("tickets");
const message = document.getElementById("message");
const logoutButton = document.getElementById("logout");

const sessionCache = {};
const movieCache = {};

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
    return data.detail || error.message;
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

function getSession(id) {
  if (!sessionCache[id]) {
    sessionCache[id] = apiRequest("sessions/" + id + "/");
  }
  return sessionCache[id];
}

function getMovie(id) {
  if (!movieCache[id]) {
    movieCache[id] = apiRequest("movies/" + id + "/");
  }
  return movieCache[id];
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

async function cancelBooking(id) {
  message.textContent = "";
  try {
    await apiRequest("bookings/" + id + "/cancel/", "POST");
    await loadTickets();
  } catch (error) {
    handleError(error);
  }
}

function renderTicket(booking, session, movie) {
  const card = document.createElement("div");
  card.className = "ticket-card";

  addText(card, "h2", movie.title);
  addText(card, "p", new Date(session.starts_at).toLocaleString("uk-UA"));
  addText(card, "p", "Ряд " + booking.row + ", місце " + booking.seat);

  if (booking.is_used) {
    addText(card, "p", "Використано", "ticket-status used");
  } else if (booking.is_paid) {
    addText(card, "p", "Оплачено", "ticket-status paid");
    const qr = document.createElement("div");
    qr.className = "ticket-qr";
    card.appendChild(qr);
    new QRCode(qr, { text: booking.ticket_code, width: 160, height: 160 });
    addText(card, "p", booking.ticket_code, "ticket-code");
  } else {
    addText(card, "p", "Не оплачено", "ticket-status unpaid");
    const pay = addText(card, "a", "Оплатити", "button-link");
    pay.href = "pay.html?booking=" + booking.id;
  }

  if (!booking.is_used) {
    const cancel = addText(card, "button", "Скасувати", "cancel-button");
    cancel.type = "button";
    cancel.addEventListener("click", function () {
      cancelBooking(booking.id);
    });
  }

  ticketsBox.appendChild(card);
}

async function loadTickets() {
  try {
    const bookings = await apiRequest("bookings/my/");
    const details = await Promise.all(
      bookings.map(async function (booking) {
        const session = await getSession(booking.session);
        const movie = await getMovie(session.movie);
        return { booking: booking, session: session, movie: movie };
      })
    );
    ticketsBox.textContent = "";
    if (details.length === 0) {
      ticketsBox.textContent = "У вас поки немає квитків.";
      return;
    }
    details.forEach(function (item) {
      renderTicket(item.booking, item.session, item.movie);
    });
  } catch (error) {
    handleError(error);
  }
}

logoutButton.addEventListener("click", function () {
  clearTokens();
  window.location.href = "index.html";
});

if (!localStorage.getItem("access")) {
  window.location.href = "login.html";
} else {
  loadTickets();
}
