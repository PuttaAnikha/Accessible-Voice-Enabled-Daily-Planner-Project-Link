const API_URL = getApiUrl('/api/auth');

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginError = document.getElementById('login-error');
  const registerError = document.getElementById('register-error');

  // Check if already logged in
  if (localStorage.getItem('token')) {
    window.location.href = 'dashboard.html';
  }

  // Tabs Logic
  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabRegister.classList.remove('active');
    tabRegister.setAttribute('aria-selected', 'false');
    
    loginForm.hidden = false;
    loginForm.classList.add('active');
    registerForm.hidden = true;
    registerForm.classList.remove('active');
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabRegister.setAttribute('aria-selected', 'true');
    tabLogin.classList.remove('active');
    tabLogin.setAttribute('aria-selected', 'false');
    
    registerForm.hidden = false;
    registerForm.classList.add('active');
    loginForm.hidden = true;
    loginForm.classList.remove('active');
  });

  // Login Logic
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const loginIdentifier = document.getElementById('login-identifier').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ loginIdentifier, password })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.msg || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'dashboard.html';
    } catch(err) {
      console.error('LOGIN_FETCH_ERROR:', {
        message: err.message,
        stack: err.stack,
        url: `${API_URL}/login`
      });
      loginError.textContent = `Network Error: ${err.message}. Ensure backend is running at ${getApiUrl('') || window.location.host}`;
      loginError.hidden = false;
    }
  });

  // Register Logic
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    registerError.hidden = true;
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, email, password })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.msg || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'dashboard.html';
    } catch(err) {
      console.error('REGISTER_FETCH_ERROR:', {
        message: err.message,
        stack: err.stack,
        url: `${API_URL}/register`
      });
      registerError.textContent = `Network Error: ${err.message}. Ensure backend is running at ${getApiUrl('') || window.location.host}`;
      registerError.hidden = false;
    }
  });
});
