const API_URL = "http://127.0.0.1:8000/api/";

async function apiRequest(path, method = "GET", body = null) {
  const headers = { "Content-Type": "application/json" };

  const access = localStorage.getItem("access");
  if (access) {
    headers["Authorization"] = "Bearer " + access;
  }

  const options = { method: method, headers: headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(API_URL + path, options);
  let data;
  try {
    data = await response.json();
  } catch (parseError) {
    data = { detail: "Некоректна відповідь сервера" };
  }

  if (!response.ok) {
    const error = new Error(JSON.stringify(data));
    error.status = response.status;
    throw error;
  }
  return data;
}
