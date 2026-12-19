// script.js
const RANGE = 400;

const districts = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore",
  "Cuddalore", "Dharmapuri", "Dindigul", "Erode",
  "Kallakurichi", "Kanchipuram", "Kanniyakumari",
  "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur",
  "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem",
  "Sivagangai", "Tenkasi", "Thanjavur", "Theni",
  "Thiruvallur", "Tiruvannamalai", "Thiruvarur",
  "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
  "Tirupathur", "Tiruppur", "Vellore",
  "Villupuram", "Virudhunagar"
];

const streets = [
  "Anna Salai",
  "Gandhi Road",
  "Nehru Street",
  "Bazaar Street",
  "Kamarajar Salai",
  "Bus Stand Road",
  "Temple Road",
  "Periyar Street"
];

const riskLabels = {
  High: "High risk",
  Average: "Average risk",
  None: "No risk"
};

const $ = id => document.getElementById(id);

function riskOf(sensor) {
  if (
    sensor.distance < 200 ||
    (sensor.waste && sensor.distance < 280)
  ) {
    return "High";
  }

  return sensor.distance < RANGE ? "Average" : "None";
}

function createSensors() {
  let index = 0;

  return districts.flatMap(district =>
    streets.map(street => {
      index++;

      return {
        id: `ESP32-${String(index).padStart(3, "0")}`,
        district,
        street,
        distance: 150 + Math.floor(Math.random() * 251),
        waste: index % 11 === 0
      };
    })
  );
}

const sensors = createSensors();

let selectedSensor = sensors[0];
let rainTimer = null;

function renderStats() {
  const counts = {
    High: 0,
    Average: 0,
    None: 0
  };

  sensors.forEach(sensor => {
    counts[riskOf(sensor)]++;
  });

  $("stats").innerHTML = `
    <div class="tile">
      <b>${sensors.length}</b>
      Sensors
    </div>

    <div class="tile">
      <b style="color:#ff7b7b">${counts.High}</b>
      High risk
    </div>

    <div class="tile">
      <b style="color:#7fa8ff">${counts.Average}</b>
      Average risk
    </div>

    <div class="tile">
      <b style="color:#f2b705">${counts.None}</b>
      No risk
    </div>
  `;
}

function renderTable() {
  $("rows").innerHTML = sensors.map(sensor => {
    const risk = riskOf(sensor);

    return `
      <tr>
        <td>${sensor.id}</td>
        <td>${sensor.district}</td>
        <td>${sensor.distance} cm</td>
        <td>
          <span class="pill ${risk}">
            ${riskLabels[risk]}
          </span>
        </td>
      </tr>
    `;
  }).join("");
}

function renderSensor() {
  const risk = riskOf(selectedSensor);

  $("distance").textContent =
    selectedSensor.distance >= RANGE
      ? "Not detected (4 m+)"
      : `${selectedSensor.distance} cm`;

  $("risk").className = `pill ${risk}`;
  $("risk").textContent = riskLabels[risk];

  $("level").value = selectedSensor.distance;
  $("waste").checked = selectedSensor.waste;
}

function render() {
  renderStats();
  renderSensor();
  renderTable();
}

function populateSensors() {
  const district = $("district").value;

  const list = sensors.filter(
    sensor => sensor.district === district
  );

  $("sensor").innerHTML = list.map(sensor => `
    <option value="${sensor.id}">
      ${sensor.id} · ${sensor.street}
    </option>
  `).join("");

  selectedSensor = list[0];
  renderSensor();
}

$("district").innerHTML = districts.map(district => `
  <option>${district}</option>
`).join("");

$("district").value = "Chennai";

$("district").onchange = populateSensors;

$("sensor").onchange = () => {
  selectedSensor = sensors.find(
    sensor => sensor.id === $("sensor").value
  );

  renderSensor();
};

$("level").oninput = () => {
  selectedSensor.distance = Number($("level").value);
  render();
};

$("waste").onchange = () => {
  selectedSensor.waste = $("waste").checked;
  render();
};

$("rain").onclick = () => {
  if (rainTimer) {
    clearInterval(rainTimer);
    rainTimer = null;
    $("rain").textContent = "Play heavy rain";
    return;
  }

  $("rain").textContent = "Stop";

  rainTimer = setInterval(() => {
    selectedSensor.distance = Math.max(
      20,
      selectedSensor.distance - 4
    );

    render();

    if (selectedSensor.distance <= 20) {
      clearInterval(rainTimer);
      rainTimer = null;
      $("rain").textContent = "Play heavy rain";
    }
  }, 100);
};

setInterval(() => {
  sensors.forEach(sensor => {
    const change = Math.round(Math.random() * 10 - 5);

    sensor.distance = Math.max(
      20,
      Math.min(RANGE, sensor.distance + change)
    );
  });

  render();
}, 3000);

populateSensors();
render();