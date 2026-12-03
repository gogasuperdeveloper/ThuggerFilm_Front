const form = document.getElementById("verify-form");
const result = document.getElementById("result");
const logoutButton = document.getElementById("logout");

function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

function goToLogin() {
  clearTokens();
  window.location.href = "login.html";
}

function showResult(text, ok) {
  result.textContent = text;
  result.className = ok ? "result-ok" : "result-error";
}

function errorMessage(error) {
  if (error.status === 400) {
    return "Вже використано";
  }
  if (error.status === 404) {
    return "Квиток не знайдено";
  }
  if (error.status === 403) {
    return "Немає доступу";
  }
  return "Помилка: " + error.message;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  try {
    const data = await apiRequest("bookings/verify/", "POST", {
      ticket_code: form.elements["ticket_code"].value.trim(),
    });
    showResult("Квиток дійсний: ряд " + data.row + ", місце " + data.seat, true);
    form.reset();
  } catch (error) {
    if (error.message.indexOf("token_not_valid") !== -1) {
      goToLogin();
      return;
    }
    showResult(errorMessage(error), false);
  }
});

logoutButton.addEventListener("click", function () {
  clearTokens();
  window.location.href = "index.html";
});

if (!localStorage.getItem("access")) {
  window.location.href = "login.html";
} else {
  apiRequest("auth/me/")
    .then(function (user) {
      if (!user.is_staff) {
        form.style.display = "none";
        showResult("Немає доступу", false);
      }
    })
    .catch(goToLogin);
}
