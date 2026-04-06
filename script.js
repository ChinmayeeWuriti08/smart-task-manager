let events = JSON.parse(localStorage.getItem("events")) || [];

function showSection(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function addEvent() {
  const title = document.getElementById("title");
  const date = document.getElementById("date");
  const type = document.getElementById("type");

  if (!title.value || !date.value) {
    alert("Fill all fields");
    return;
  }

  events.push({
    title: title.value,
    date: date.value,
    type: type.value
  });

  localStorage.setItem("events", JSON.stringify(events));

  // clear form
  title.value = "";
  date.value = "";
  type.selectedIndex = 0;

  updateUI();
  showSection("dashboard");
}

function deleteEvent(index) {
  events.splice(index, 1);
  localStorage.setItem("events", JSON.stringify(events));
  updateUI();
}

function displayEvents() {
  const list = document.getElementById("events");
  list.innerHTML = "";

  events.forEach((e, index) => {
    let div = document.createElement("div");
    div.className = "event-card";

    div.innerHTML = `
      <div>
        <strong>${e.title}</strong><br>
        <small>${e.type} • ${e.date}</small>
      </div>
      <button class="delete-btn" onclick="deleteEvent(${index})">❌</button>
    `;

    list.appendChild(div);
  });
}

function generateSuggestions() {
  const box = document.getElementById("suggestions");
  box.innerHTML = "";

  if (events.length === 0) {
    box.innerHTML = `<div style="opacity:0.6">No suggestions</div>`;
    return;
  }

  let today = new Date();

  events.forEach(e => {
    let eventDate = new Date(e.date);
    let diff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));

    let message = "";

    // 🔥 Hackathon
    if (e.type === "Hackathon") {
      if (diff <= 4 && diff >= 0) {
        message = `🔥 Start preparing for ${e.title}`;
      } else {
        message = `💡 Upcoming hackathon: ${e.title}`;
      }
    }

    // 📘 Exam / Contest
    else if (e.type === "Exam" || e.type === "Contest") {
      if (diff <= 3 && diff >= 0) {
        message = `📘 Prepare for ${e.title}`;
      } else {
        message = `💡 Practice for ${e.title}`;
      }
    }

    // 🧘 Personal
    else if (e.type === "Personal") {
      message = `🧘 Plan ahead for ${e.title}`;
    }

    let div = document.createElement("div");
    div.className = "suggestion-card";
    div.innerText = message;

    box.appendChild(div);
  });
}

function generateMonthSuggestions() {
  const box = document.getElementById("monthSuggestions");
  box.innerHTML = "";

  let today = new Date();

  events.forEach(e => {
    let eventDate = new Date(e.date);
    let diff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
  });
}

function generateAlerts() {
  const box = document.getElementById("alerts");
  box.innerHTML = "";

  let today = new Date();

  events.forEach(e => {
    let eventDate = new Date(e.date);
    let diff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));

    if (diff === 1) {
      box.innerHTML += `
        <div class="alert-card">
          ⚠️ ${e.title} is tomorrow
        </div>`;
    }
    else if (diff === 2) {
      box.innerHTML += `
        <div class="alert-card">
          ⏳ ${e.title} in 2 days
        </div>`;
    }
  });

  if (box.innerHTML === "") {
    box.innerHTML = `<div style="opacity:0.6">No urgent alerts</div>`;
  }
}

function generateMonth() {
  const box = document.getElementById("month");
  box.innerHTML = "";

  let totalEvents = events.length;
  

  let status = "Free";
  if (totalEvents >= 5) status = "PACKED 🔴";
  else if (totalEvents >= 3) status = "BUSY 🟡";
  else if (totalEvents >= 1) status = "LIGHT 🟢";

  // ✅ Overall Load
  let summary = document.createElement("div");
  summary.className = "week-card";

  summary.innerHTML = `
    <strong>Overall Load</strong>
    <span>${totalEvents} events</span>
    <span>${status}</span>
  `;

  box.appendChild(summary);

  // ✅ Weeks
  const weeks = [
    { name: "Week 1 (1–7)", start: 1, end: 7 },
    { name: "Week 2 (8–14)", start: 8, end: 14 },
    { name: "Week 3 (15–21)", start: 15, end: 21 },
    { name: "Week 4 (22–31)", start: 22, end: 31 }
  ];

  weeks.forEach(w => {
    let count = 0;

    events.forEach(e => {
      let d = new Date(e.date).getDate();
      if (d >= w.start && d <= w.end) count++;
    });

    let difficulty = "Free";
    if (count >= 3) difficulty = "🔴 Tough";
    else if (count === 2) difficulty = " 🟡 Medium";
    else if (count === 1) difficulty = " 🟢 Light";

    let div = document.createElement("div");
    div.className = "week-card";

    div.innerHTML = `
      <span>${w.name}</span>
      <span>${count} events</span>
      <span>${difficulty}</span>
    `;

    box.appendChild(div);
  });
}

function generateCalendar() {
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Add day headers
  days.forEach(day => {
    let div = document.createElement("div");
    div.className = "day-header";
    div.innerText = day;
    grid.appendChild(div);
  });

  let today = new Date();
  let year = today.getFullYear();
  let month = today.getMonth();

  let firstDay = new Date(year, month, 1).getDay();
  let totalDays = new Date(year, month + 1, 0).getDate();

  // Empty slots before first day
  for (let i = 0; i < firstDay; i++) {
    let empty = document.createElement("div");
    grid.appendChild(empty);
  }

  // Actual days
  for (let i = 1; i <= totalDays; i++) {
    let div = document.createElement("div");
    div.className = "day";
    div.innerHTML = `<strong>${i}</strong>`;

    events.forEach(e => {
      let d = new Date(e.date);
      if (d.getDate() === i && d.getMonth() === month) {
        div.classList.add("has-event");
        div.innerHTML += `<br><small>${e.title}</small>`;
      }
    });

    grid.appendChild(div);
  }
}

function updateUI() {
  displayEvents();
  generateSuggestions();  // 🔥 IMPORTANT
  generateAlerts();
  generateMonth();
  generateCalendar();
}
updateUI();