function getLast7Days() {
    const days = [];
    const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString(); // for storage
      const dayName = dayNames[d.getDay()];  // for display
      days.push({ date: dateStr, label: dayName });
    }
    return days;
}

  // Load data
  let data = JSON.parse(localStorage.getItem("weekData")) || [];
  let streak = Number(localStorage.getItem("streak")) || 0;

function saveData() {
    const screenTime = Number(document.getElementById("screenTime").value);
    const goal = Number(document.getElementById("goal").value);
  
    if (!screenTime || !goal) {
      alert("Please enter both values");
      return;
    }
  
    const today = new Date().toLocaleDateString();
  
    // Replace today's entry if exists
    data = data.filter(d => d.date !== today);
    data.push({ date: today, screenTime, goal });
  
    if (data.length > 7) data.shift(); // keep last 7 entries
  
    localStorage.setItem("weekData", JSON.stringify(data));
    localStorage.setItem("goal", goal);
  
    // Motivational feedback + streak update
    const resultEl = document.getElementById("result");
    if (screenTime <= goal) {
      streak++;
      resultEl.innerHTML = `🔥 Goal achieved! Congrats!`;
    } else {
      streak = 0;
      resultEl.innerHTML = `⚠️ Goal missed. Keep trying!`;
    }
    localStorage.setItem("streak", streak);
  
    document.getElementById("streak").innerHTML = `🔥 Streak: ${streak} days`;
    document.getElementById("screenTime").value = "";
  
    drawChart();
    renderHistory();
    renderStats();
}
  
  // Draw 7-day chart
  function drawChart() {
    const canvas = document.getElementById("chart");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  
    const days = getLast7Days();
    const chartData = days.map(d => {
      const entry = data.find(e => e.date === d.date);
      return entry ? entry.screenTime : 0;
    });
  
    const max = Math.max(...chartData, 1);
  
    chartData.forEach((val, i) => {
      const x = 30 + i * 45;
      const height = (val / max) * 120;
      const entry = data.find(e => e.date === days[i].date);
      ctx.fillStyle = entry && entry.screenTime <= (entry.goal || 0) ? "#22c55e" : "#ef4444";
  
      ctx.fillRect(x, 150 - height, 30, height);
  
      ctx.fillStyle = "white";
      ctx.font = "12px Arial";
      ctx.fillText(val > 0 ? val + "m" : "-", x, 145 - height);
      ctx.fillText(days[i].label, x, 165); // Day name instead of date
    });
  }
  
  
  // Weekly history
  function renderHistory() {
    const history = document.getElementById("history");
    history.innerHTML = "";
  
    const days = getLast7Days();
    days.forEach(d => {
      const entry = data.find(e => e.date === d.date);
      const row = document.createElement("div");
      row.className = "history-item " + (entry && entry.screenTime <= (entry.goal || 0) ? "success" : "fail");
      row.innerHTML = `<span>${d.label}</span><span>${entry ? entry.screenTime + " min" : "-"}</span>`;
      history.appendChild(row);
    });
  }
  
  // Weekly stats
  function renderStats() {
    if (data.length === 0) {
      document.getElementById("stats").innerHTML = "No data yet.";
      return;
    }
  
    const last7 = getLast7Days().map(day => {
      const entry = data.find(d => d.date === day);
      return entry ? entry.screenTime : null;
    }).filter(v => v !== null);
  
    if (last7.length === 0) {
      document.getElementById("stats").innerHTML = "No data yet.";
      return;
    }
  
    const avg = Math.round(last7.reduce((sum, val) => sum + val, 0) / last7.length);
    const best = Math.min(...last7);
    const worst = Math.max(...last7);
  
    let bestDay = data.find(d => d.screenTime === best).date;
    let worstDay = data.find(d => d.screenTime === worst).date;
  
    document.getElementById("stats").innerHTML = `
      Average: ${avg} min<br>
      Best Day: ${bestDay} (${best} min)<br>
      Worst Day: ${worstDay} (${worst} min)
    `;
  }
  
  window.onload = function () {
    const savedGoal = localStorage.getItem("goal");
    if (savedGoal) document.getElementById("goal").value = savedGoal;
    document.getElementById("streak").innerHTML = `🔥 Streak: ${streak} days`;
  
    drawChart();
    renderHistory();
    renderStats();
  };
  
  