const token = localStorage.getItem('token');
const userName = localStorage.getItem('userName');

if (!token) {
  window.location.href = 'index.html';
}

document.getElementById('welcomeText').textContent = `Welcome, ${userName}`;

let currentUser = null;

async function loadUserData() {
  try {
    const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();

    if (response.ok) {
      currentUser = data;
      if (!currentUser.stage3.unlocked) {
        alert('Stage 3 is locked. Complete Stage 2 first.');
        window.location.href = 'stage2.html';
        return;
      }
      renderStage3();
    } else {
      window.location.href = 'index.html';
    }
  } catch (err) {
    document.getElementById('motivationText').textContent = 'Could not load data.';
  }
}

function renderStage3() {
updateGoalsDisplay();
  const currentDay = currentUser.stage3.currentDay;
  const stage3Completed = currentUser.stage3.completed;

  document.getElementById('dayInfo').textContent = stage3Completed
    ? 'Stage 3 complete! You made it.'
    : `Day ${currentDay} of 90`;

  if (!stage3Completed) {
    const dayEntry = currentUser.stage3.days.find(d => d.dayNumber === currentDay);
    document.getElementById('taskDisplay').innerHTML =
      `Today's tasks:<br>1. ${dayEntry.tasks[0]}<br>2. ${dayEntry.tasks[1]}`;
    document.getElementById('checkInBtn').style.display = 'inline-block';
  } else {
    document.getElementById('taskDisplay').textContent = '';
    document.getElementById('checkInBtn').style.display = 'none';
    document.getElementById('motivationText').textContent = '90 days done. This is who you are now.';
  }

  const daysGrid = document.getElementById('daysGrid');
  daysGrid.innerHTML = '';

  currentUser.stage3.days.forEach(day => {
    const box = document.createElement('div');
    box.style.width = '26px';
    box.style.height = '26px';
    box.style.display = 'flex';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.borderRadius = '5px';
    box.style.fontSize = '9px';
    box.textContent = day.dayNumber;

    if (day.completed) {
      box.style.background = '#4fa3ff';
      box.style.color = '#000';
    } else if (day.dayNumber === currentDay) {
      box.style.background = '#333';
      box.style.border = '2px solid #4fa3ff';
      box.style.color = '#fff';
    } else {
      box.style.background = '#1a1a1a';
      box.style.color = '#555';
    }

    daysGrid.appendChild(box);
  });
}

document.getElementById('checkInBtn').addEventListener('click', async () => {
  const dayNumber = currentUser.stage3.currentDay;

  try {
    const response = await fetch(`https://discipline-mode-tracker.onrender.com/api/user/stage3/checkin/${dayNumber}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      currentUser = data.user;
      renderStage3();
      document.getElementById('motivationText').textContent = 'Day marked. Keep rising.';
    } else {
      document.getElementById('motivationText').textContent = data.message || 'Something went wrong.';
    }
  } catch (err) {
    document.getElementById('motivationText').textContent = 'Could not save check-in.';
  }
});

function updateGoalsDisplay() {
  const goals = currentUser.stage3.longTermGoals;
  document.getElementById('booksCount').textContent = goals.booksRead.length;
  document.getElementById('distanceCount').textContent = goals.totalDistanceKm;
  document.getElementById('pushupCount').textContent = goals.totalPushups;
  document.getElementById('skillsList').textContent =
    goals.skillsLearned.length > 0 ? goals.skillsLearned.join(', ') : 'None yet';
}

document.getElementById('addBookBtn').addEventListener('click', async () => {
  const bookTitle = document.getElementById('bookInput').value;
  if (!bookTitle) return;

  if (currentUser.stage3.longTermGoals.booksRead.length >= 6) {
    alert('You have already completed all 6 books.');
    return;
  }

  const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/stage3/goal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ bookFinished: bookTitle })
  });
  const data = await response.json();
  if (response.ok) {
    currentUser = data.user;
    updateGoalsDisplay();
    document.getElementById('bookInput').value = '';
  }
});

document.getElementById('addDistanceBtn').addEventListener('click', async () => {
  const distance = parseFloat(document.getElementById('distanceInput').value);
  if (!distance) return;

  const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/stage3/goal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ distanceKm: distance })
  });
  const data = await response.json();
  if (response.ok) {
    currentUser = data.user;
    updateGoalsDisplay();
    document.getElementById('distanceInput').value = '';
  }
});

document.getElementById('addPushupBtn').addEventListener('click', async () => {
  const pushups = parseInt(document.getElementById('pushupInput').value);
  if (!pushups) return;

  const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/stage3/goal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ pushups: pushups })
  });
  const data = await response.json();
  if (response.ok) {
    currentUser = data.user;
    updateGoalsDisplay();
    document.getElementById('pushupInput').value = '';
  }
});

document.getElementById('addSkillBtn').addEventListener('click', async () => {
  const skill = document.getElementById('skillInput').value;
  if (!skill) return;

  const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/stage3/goal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ skillLearned: skill })
  });
  const data = await response.json();
  if (response.ok) {
    currentUser = data.user;
    updateGoalsDisplay();
    document.getElementById('skillInput').value = '';
  }
});
loadUserData();