const signupBtn = document.getElementById('signupBtn');
const signupMessage = document.getElementById('signupMessage');

signupBtn.addEventListener('click', async () => {
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;

  if (!name || !email || !password) {
    signupMessage.textContent = 'Please fill in all fields.';
    return;
  }

  try {
    const response = await fetch('https:/discipline-mode-tracker.onrender.com/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (response.ok) {
      signupMessage.textContent = 'Account created! You can now log in.';
    } else {
      signupMessage.textContent = data.message || 'Something went wrong.';
    }
  } catch (error) {
    signupMessage.textContent = 'Could not connect to server.';
  }
});
const loginBtn = document.getElementById('loginBtn');
const loginMessage = document.getElementById('loginMessage');

loginBtn.addEventListener('click', async () => {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    loginMessage.textContent = 'Please fill in both fields.';
    return;
  }

  try {
    const response = await fetch('https:/discipline-mode-tracker.onrender.com/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

if (response.ok) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('userName', data.user.name);
  window.location.href = 'dashboard.html';
} else {
      loginMessage.textContent = data.message || 'Login failed.';
    }
  } catch (error) {
    loginMessage.textContent = 'something went wrong.Please try again.';
  }
  });