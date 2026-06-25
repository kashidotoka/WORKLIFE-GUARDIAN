let startTime;
let timerInterval;
let totalTodaySeconds = 0;

// Start Work
function startWork() {
    if (timerInterval) return;

    startTime = new Date();
    localStorage.setItem("startTime", startTime);

    timerInterval = setInterval(() => {
        let now = new Date();
        let diff = Math.floor((now - startTime) / 1000);

        document.getElementById("timer").innerText =
            formatTime(diff);

        if (diff === 2700) {
            alert("☕ Time for a break!");
        }
    }, 1000);
}

// End Work
function endWork() {
    if (!timerInterval) return;

    clearInterval(timerInterval);
    timerInterval = null;

    let endTime = new Date();
    let sessionSeconds =
        Math.floor((endTime - startTime) / 1000);

    totalTodaySeconds += sessionSeconds;

    saveSession(sessionSeconds);

    localStorage.removeItem("startTime");

    updateTodayDisplay();
    updateWeeklyDisplay();
    updateMonthlyDisplay();
    updateGoalProgress();
    displayHistory();
    updateWellnessTip();

    document.getElementById("timer").innerText =
        "00:00:00";
}

function formatTime(seconds) {
    let hrs = Math.floor(seconds / 3600);
    let mins = Math.floor((seconds % 3600) / 60);
    let secs = seconds % 60;

    return (
        String(hrs).padStart(2, "0") + ":" +
        String(mins).padStart(2, "0") + ":" +
        String(secs).padStart(2, "0")
    );
}

function saveSession(seconds) {
    let sessions =
        JSON.parse(localStorage.getItem("sessions")) || [];

    sessions.push({
        date: new Date().toISOString(),
        duration: seconds
    });

    localStorage.setItem(
        "sessions",
        JSON.stringify(sessions)
    );
}

function updateTodayDisplay() {
    let hours = (totalTodaySeconds / 3600).toFixed(2);

    document.getElementById("todayHours").innerText =
        "Today's Work Time: " + hours + " hours";
}

function loadSessions() {

    let sessions =
        JSON.parse(localStorage.getItem("sessions")) || [];

    let today =
        new Date().toISOString().split("T")[0];

    totalTodaySeconds = 0;

    sessions.forEach(session => {
        let sessionDate =
            session.date.split("T")[0];

        if (sessionDate === today) {
            totalTodaySeconds += session.duration;
        }
    });

    updateTodayDisplay();
    updateWeeklyDisplay();
    updateMonthlyDisplay();
    updateGoalProgress();
    displayHistory();
    updateWellnessTip();
    
}

window.onload = function () {

    loadSessions();

    let savedStartTime =
        localStorage.getItem("startTime");

    if (savedStartTime) {

        startTime = new Date(savedStartTime);

        timerInterval = setInterval(() => {

            let now = new Date();

            let diff =
                Math.floor((now - startTime) / 1000);

            document.getElementById("timer").innerText =
                formatTime(diff);

        }, 1000);
    }
};

function updateWeeklyDisplay() {

    let sessions =
        JSON.parse(localStorage.getItem("sessions")) || [];

    let weeklySeconds = 0;

    let weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    sessions.forEach(session => {

        let date = new Date(session.date);

        if (date >= weekAgo) {
            weeklySeconds += session.duration;
        }
    });

    let weeklyHours =
        (weeklySeconds / 3600).toFixed(2);

    document.getElementById("weeklyHours").innerText =
        "Weekly Work Time: " + weeklyHours + " hours";

    let overtime =
        Math.max(0, weeklyHours - 40);

    document.getElementById("overtime").innerText =
        "Overtime: " + overtime.toFixed(2) + " hours";
}

function updateMonthlyDisplay() {

    let sessions =
        JSON.parse(localStorage.getItem("sessions")) || [];

    let currentMonth =
        new Date().getMonth();

    let monthlySeconds = 0;

    sessions.forEach(session => {

        let date = new Date(session.date);

        if (date.getMonth() === currentMonth) {
            monthlySeconds += session.duration;
        }
    });

    let monthlyHours =
        (monthlySeconds / 3600).toFixed(2);

    document.getElementById("monthlyHours").innerText =
        "Monthly Work Time: " + monthlyHours + " hours";
}
function updateGoalProgress() {

    let goal =
        localStorage.getItem("dailyGoal") || 8;

    let workedHours =
        totalTodaySeconds / 3600;

    document.getElementById("goalProgress").innerText =
        "Progress: " +
        workedHours.toFixed(2) +
        " / " +
        goal +
        " Hours";

    if (workedHours >= goal) {
        document.getElementById("goalText").innerText =
            "🎉 Goal Achieved!";
    }
}

function saveGoal() {

    let goal =
        document.getElementById("goalInput").value;

    localStorage.setItem("dailyGoal", goal);

    alert("Goal Saved!");
}


function displayHistory() {

    let sessions =
        JSON.parse(localStorage.getItem("sessions")) || [];

    let historyDiv =
        document.getElementById("history");

    historyDiv.innerHTML = "";

    sessions.slice().reverse().forEach(session => {

        let date =
            new Date(session.date)
            .toLocaleDateString();

        let hours =
            (session.duration / 3600).toFixed(2);

        historyDiv.innerHTML +=
            `<div class="history-card">
            📅 ${date} - ⏱ ${hours} hrs
            </div>`;
    });
}

function clearHistory() {

    localStorage.removeItem("sessions");

    loadSessions();

    alert("History Cleared");
}

function toggleDarkMode() {

    document.body.classList.toggle(
        "dark-mode"
    );

    let btn =
        document.getElementById("darkModeBtn");

    if (
        document.body.classList.contains(
            "dark-mode"
        )
    ) {
        btn.innerText =
            "☀️ Light Mode";
    } else {
        btn.innerText =
            "🌙 Dark Mode";
    }
}

function downloadReport() {

    let report =
        document.getElementById("todayHours").innerText;

    let blob =
        new Blob([report],
        { type: "text/plain" });

    let a =
        document.createElement("a");

    a.href =
        URL.createObjectURL(blob);

    a.download =
        "WorkReport.txt";

    a.click();
}
function updateWellnessTip() {

    let hours = totalTodaySeconds / 3600;

    let tip = "😊 Maintain a healthy work-life balance.";

    if (hours >= 4) {
        tip = "💧 Remember to drink water regularly.";
    }

    if (hours >= 6) {
        tip = "🚶 Take a short walk and stretch.";
    }

    if (hours >= 8) {
        tip = "😴 Consider taking a break to avoid burnout.";
    }

    document.getElementById("wellnessTip").innerText =
        tip;
}
