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
      if (!currentUser.stage2.unlocked) {
        alert('Stage 2 is locked. Complete Stage 1 first.');
        window.location.href = 'dashboard.html';
        return;
      }
      renderStage2();
    } else {
      window.location.href = 'index.html';
    }
  } catch (err) {
    document.getElementById('motivationText').textContent = 'Could not load data.';
  }
}

function renderStage2() {
  const currentDay = currentUser.stage2.currentDay;
  const stage2Completed = currentUser.stage2.completed;

  document.getElementById('dayInfo').textContent = stage2Completed
    ? 'Stage 2 complete!'
    : `Day ${currentDay} of 45`;

  document.getElementById('booksCount').textContent = currentUser.stage2.longTermGoal.booksRead.length;
  document.getElementById('distanceCount').textContent = currentUser.stage2.longTermGoal.totalDistanceKm;

  if (!stage2Completed) {
    const dayEntry = currentUser.stage2.days.find(d => d.dayNumber === currentDay);
    document.getElementById('taskDisplay').textContent = `Today's task: ${dayEntry.task}`;
    document.getElementById('checkInBtn').style.display = 'inline-block';
  } else {
    document.getElementById('taskDisplay').textContent = '';
    document.getElementById('checkInBtn').style.display = 'none';
    document.getElementById('motivationText').textContent = 'You rose. Stage 3 unlocked.';
  }

  const daysGrid = document.getElementById('daysGrid');
  daysGrid.innerHTML = '';

  currentUser.stage2.days.forEach(day => {
    const box = document.createElement('div');
    box.style.width = '32px';
    box.style.height = '32px';
    box.style.display = 'flex';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.borderRadius = '6px';
    box.style.fontSize = '11px';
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
  const dayNumber = currentUser.stage2.currentDay;

  try {
    const response = await fetch(`https://discipline-mode-tracker.onrender.com/api/user/stage2/checkin/${dayNumber}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      currentUser = data.user;
      renderStage2();
      document.getElementById('motivationText').textContent = 'Task done. Keep rising.';
    } else {
      document.getElementById('motivationText').textContent = data.message || 'Something went wrong.';
    }
  } catch (err) {
    document.getElementById('motivationText').textContent = 'Could not save check-in.';
  }
});

document.getElementById('addBookBtn').addEventListener('click', async () => {
  const bookTitle = document.getElementById('bookInput').value;
  if (!bookTitle) return;

  if (currentUser.stage2.longTermGoal.booksRead.length >= 2) {
    alert('You have already completed both books for this goal.');
    return;
  }
  try {
    const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/stage2/goal', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ bookFinished: bookTitle })
    });

    const data = await response.json();
    if (response.ok) {
      currentUser = data.user;
      renderStage2();
      document.getElementById('bookInput').value = '';
    }
  } catch (err) {
    console.log(err);
  }
});

document.getElementById('addDistanceBtn').addEventListener('click', async () => {
  const distance = parseFloat(document.getElementById('distanceInput').value);
  if (!distance) return;

  try {
    const response = await fetch('https://discipline-mode-tracker.onrender.com/api/user/stage2/goal', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ distanceKm: distance })
    });

    const data = await response.json();
    if (response.ok) {
      currentUser = data.user;
      renderStage2();
      document.getElementById('distanceInput').value = '';
    }
  } catch (err) {
    console.log(err);
  }
});

loadUserData();