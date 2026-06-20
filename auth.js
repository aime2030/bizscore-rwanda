(function () {
  const DEMO_USER = {
    name: "Demo Entrepreneur",
    email: "demo@bizscore.rw",
    password: "Demo123"
  };

  function getUsers() {
    const users = JSON.parse(localStorage.getItem("bizscoreUsers") || "[]");
    const hasDemo = users.some(user => user.email.toLowerCase() === DEMO_USER.email);
    if (!hasDemo) {
      users.push(DEMO_USER);
      localStorage.setItem("bizscoreUsers", JSON.stringify(users));
    }
    return users;
  }

  function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `form-message ${type}`;
  }

  function setCurrentUser(user) {
    localStorage.setItem("bizscoreCurrentUser", JSON.stringify({
      name: user.name,
      email: user.email
    }));
  }

  function currentUser() {
    return JSON.parse(localStorage.getItem("bizscoreCurrentUser") || "null");
  }

  getUsers();

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", event => {
      event.preventDefault();
      const message = document.getElementById("registerMessage");
      const name = document.getElementById("registerName").value.trim();
      const email = document.getElementById("registerEmail").value.trim().toLowerCase();
      const password = document.getElementById("registerPassword").value;
      const confirm = document.getElementById("registerConfirm").value;

      if (password !== confirm) {
        showMessage(message, "Passwords do not match.", "error");
        return;
      }

      const users = getUsers();
      if (users.some(user => user.email.toLowerCase() === email)) {
        showMessage(message, "An account with this email already exists.", "error");
        return;
      }

      const user = { name, email, password };
      users.push(user);
      localStorage.setItem("bizscoreUsers", JSON.stringify(users));
      setCurrentUser(user);
      showMessage(message, "Account created. Opening your dashboard...", "success");

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 700);
    });
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", event => {
      event.preventDefault();
      const message = document.getElementById("loginMessage");
      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const password = document.getElementById("loginPassword").value;

      const user = getUsers().find(item =>
        item.email.toLowerCase() === email && item.password === password
      );

      if (!user) {
        showMessage(message, "Incorrect email or password. You can use the demo account shown on this page.", "error");
        return;
      }

      setCurrentUser(user);
      showMessage(message, "Login successful. Opening your dashboard...", "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 500);
    });
  }

  if (document.body.classList.contains("dashboard-page")) {
    const user = currentUser();
    if (!user) {
      window.location.replace("login.html");
      return;
    }

    const nameElement = document.getElementById("userName");
    const initialElement = document.getElementById("userInitial");
    if (nameElement) nameElement.textContent = user.name;
    if (initialElement) initialElement.textContent = user.name.charAt(0).toUpperCase();

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("bizscoreCurrentUser");
        window.location.href = "login.html";
      });
    }
  }

  window.BizScoreAuth = {
    currentUser
  };
})();
