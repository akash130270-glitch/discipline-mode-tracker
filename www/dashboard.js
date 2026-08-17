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
      renderDashboard();
    } else {
      window.location.href = 'index.html';
    }
  } catch (err) {
    document.getElementById('motivationText').textContent = 'Could not load data.';
  }
}

function renderDashboard() {
  const currentDay = currentUser.stage1.currentDay;
  const stage1Completed = currentUser.stage1.completed;

  document.getElementById('dayInfo').textContent = stage1Completed
    ? 'Stage 1 complete!'
    : `Day ${currentDay} of 21`;

  // Render habit checkboxes for today
  const habitsList = document.getElementById('habitsList');
  habitsList.innerHTML = '';

  if (!stage1Completed) {
    let requiredCount;
    if (currentDay <= 5) requiredCount = 3;
    else if (currentDay <= 15) requiredCount = 4;
    else requiredCount = 5;

    const hint = document.createElement('p');
    hint.textContent = `Complete at least ${requiredCount} of 5 habits today.`;
    habitsList.appendChild(hint);

    currentUser.stage1.habits.forEach(habit => {
      const label = document.createElement('label');
      label.style.display = 'block';
      label.innerHTML = `<input type="checkbox" class="habitCheckbox" value="${habit}"> ${habit}`;
      habitsList.appendChild(label);
    });

    document.getElementById('checkInBtn').style.display = 'inline-block';
  } else {
    document.getElementById('checkInBtn').style.display = 'none';
    document.getElementById('motivationText').textContent = 'You rose. Stage 2 unlocked.';
  }

  // Render the 21-day grid
  const daysGrid = document.getElementById('daysGrid');
  daysGrid.innerHTML = '';

  currentUser.stage1.days.forEach(day => {
    const box = document.createElement('div');
    box.style.width = '36px';
    box.style.height = '36px';
    box.style.display = 'flex';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.borderRadius = '6px';
    box.style.fontSize = '12px';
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
  const checkboxes = document.querySelectorAll('.habitCheckbox:checked');
  const habitsCompleted = Array.from(checkboxes).map(cb => cb.value);
  const dayNumber = currentUser.stage1.currentDay;

  try {
    const response = await fetch(`https://discipline-mode-tracker.onrender.com/api/user/checkin/${dayNumber}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ habitsCompleted })
    });

    const data = await response.json();

    if (response.ok) {
      currentUser = data.user;
      renderDashboard();
      document.getElementById('motivationText').textContent = 'Day marked. Keep rising.';
    } else {
      document.getElementById('motivationText').textContent = data.message || 'Something went wrong.';
    }
  } catch (err) {
    document.getElementById('motivationText').textContent = 'Could not save check-in.';
  }
});

loadUserData();