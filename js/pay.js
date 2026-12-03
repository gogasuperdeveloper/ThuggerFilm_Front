const params = new URLSearchParams(window.location.search);
const bookingId = Number(params.get("booking"));

const payTitle = document.getElementById("pay-title");
const payInfo = document.getElementById("pay-info");
const message = document.getElementById("message");
const payForm = document.getElementById("pay-form");
const payButton = document.getElementById("pay-button");
const logoutButton = document.getElementById("logout");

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

function hideForm() {
  payForm.style.display = "none";
}

async function loadBooking() {
  try {
    const bookings = await apiRequest("bookings/my/");
    const booking = bookings.find(function (item) {
      return item.id === bookingId;
    });
    if (!booking) {
      message.textContent = "Бронювання не знайдено";
      hideForm();
      return;
    }
    if (booking.is_paid) {
      message.textContent = "Бронювання вже оплачено";
      hideForm();
      return;
    }
    const session = await apiRequest("sessions/" + booking.session + "/");
    const movie = await apiRequest("movies/" + session.movie + "/");
    payTitle.textContent = movie.title;
    payInfo.textContent =
      new Date(session.starts_at).toLocaleString("uk-UA") +
      " · ряд " +
      booking.row +
      ", місце " +
      booking.seat +
      " · " +
      session.price +
      " грн";
  } catch (error) {
    handleError(error);
    hideForm();
  }
}

async function pay(event) {
  event.preventDefault();
  message.textContent = "";
  payButton.disabled = true;
  try {
    await apiRequest("bookings/" + bookingId + "/pay/", "POST", {
      card_number: document.getElementById("card-number").value.replace(/\s/g, ""),
      expiry_month: Number(document.getElementById("expiry-month").value),
      expiry_year: Number(document.getElementById("expiry-year").value),
    });
    window.location.href = "my-tickets.html";
  } catch (error) {
    handleError(error);
    payButton.disabled = false;
  }
}

payForm.addEventListener("submit", pay);

logoutButton.addEventListener("click", function () {
  clearTokens();
  window.location.href = "index.html";
});

if (!bookingId) {
  message.textContent = "Бронювання не вказано";
  hideForm();
} else if (!localStorage.getItem("access")) {
  window.location.href = "login.html";
} else {
  loadBooking();
}
