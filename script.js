// script.js
// Standalone homepage preview.
// Statistics are simulated. Login requires the original application logic.

const sensors = Array.from({ length: 318 }, (_, i) => ({
  id: `ESP32-${String(i + 1).padStart(3, "0")}`,
  distance: Math.max(20, Math.min(400, 380 - (i * 37 % 210))),
  waste: i % 11 === 4
}));

function riskOf(sensor) {
  if (
    sensor.distance < 200 ||
    (sensor.waste && sensor.distance < 280)
  ) {
    return "High";
  }

  return sensor.distance < 400 ? "Average" : "None";
}

function hero() {
  const counts = { High: 0, Average: 0, None: 0 };

  sensors.forEach(sensor => {
    counts[riskOf(sensor)]++;
  });

  document.getElementById("hc").innerHTML = `
    <div class="chip">
      <b style="color:#ff7b7b">${counts.High}</b>
      <span>drains at high risk</span>
    </div>

    <div class="chip">
      <b style="color:#7fa8ff">${counts.Average}</b>
      <span>average risk</span>
    </div>

    <div class="chip">
      <b style="color:#f2b705">${counts.None}</b>
      <span>no risk</span>
    </div>

    <div class="chip">
      <b>10 mm</b>
      <span>rain forecast</span>
    </div>
  `;
}

const buttons = document.querySelectorAll("[data-role]");
const loginForm = document.getElementById("lf");

buttons.forEach(button => {
  button.addEventListener("click", () => {
    buttons.forEach(item => item.classList.remove("on"));
    button.classList.add("on");

    const role = button.dataset.role;

    const title = {
      citizen: "Citizen",
      worker: "Worker",
      head: "Municipality head"
    }[role];

    loginForm.innerHTML = `
      <h2>${title} login</h2>

      <form id="preview-login">
        <label for="user-id">User ID</label>
        <input id="user-id" required autocomplete="username">

        <label for="password">Password</label>
        <input id="password" type="password"
               required autocomplete="current-password">

        <button type="submit">Login</button>
      </form>

      <p class="small" id="message"></p>
    `;

    document.getElementById("preview-login")
      .addEventListener("submit", event => {
        event.preventDefault();

        document.getElementById("message").textContent =
          "Connect the original DrainShield login logic to enable login.";
      });
  });
});

hero();
