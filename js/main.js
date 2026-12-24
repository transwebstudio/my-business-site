(() => {
  const authCard = document.getElementById("auth-card");
  const uploadCard = document.getElementById("upload-card");
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const authStatus = document.getElementById("auth-status");
  const activeUser = document.getElementById("active-user");
  const logoutBtn = document.getElementById("logout-btn");
  const uploadForm = document.getElementById("upload-form");
  const fileInput = document.getElementById("doc-files");
  const fileList = document.getElementById("file-list");
  const uploadStatus = document.getElementById("upload-status");

  if (!authCard || !uploadCard) return;

  const MAX_BYTES = 25 * 1024 * 1024;
  const ALLOWED_TYPES = new Set([
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
  ]);

  const setTab = (mode) => {
    const isRegister = mode === "register";
    loginForm.hidden = isRegister;
    registerForm.hidden = !isRegister;
    tabLogin.setAttribute("aria-selected", String(!isRegister));
    tabRegister.setAttribute("aria-selected", String(isRegister));
    tabLogin.className = isRegister ? "btn btn-secondary" : "btn btn-primary";
    tabRegister.className = isRegister ? "btn btn-primary" : "btn btn-secondary";
    authStatus.textContent = "";
  };

  const setLoggedInUI = (email) => {
    const signedIn = Boolean(email);
    authCard.hidden = signedIn;
    uploadCard.hidden = !signedIn;
    if (signedIn && activeUser) activeUser.textContent = email;
  };

  const checkSession = async () => {
    try {
      const res = await fetch("/api/auth/session", { credentials: "include" });
      if (!res.ok) return setLoggedInUI("");
      const data = await res.json();
      setLoggedInUI(data?.user?.email || "");
    } catch {
      setLoggedInUI("");
    }
  };

  tabLogin?.addEventListener("click", () => setTab("login"));
  tabRegister?.addEventListener("click", () => setTab("register"));

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email")?.value?.trim();
    const password = document.getElementById("login-password")?.value || "";
    authStatus.textContent = "Signing in...";
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        authStatus.textContent = data.error || "Invalid email or password.";
        return;
      }
      setLoggedInUI(data?.user?.email || email);
    } catch {
      authStatus.textContent = "Auth backend is not connected yet.";
    }
  });

  registerForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("reg-name")?.value?.trim();
    const email = document.getElementById("reg-email")?.value?.trim();
    const password = document.getElementById("reg-password")?.value || "";
    authStatus.textContent = "Creating account...";
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        authStatus.textContent = data.error || "Could not create account.";
        return;
      }
      setLoggedInUI(data?.user?.email || email);
    } catch {
      authStatus.textContent = "Auth backend is not connected yet.";
    }
  });

  logoutBtn?.addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => {});
    fileList.innerHTML = "";
    uploadStatus.textContent = "";
    setLoggedInUI("");
  });

  fileInput?.addEventListener("change", () => {
    fileList.innerHTML = "";
    for (const file of Array.from(fileInput.files || [])) {
      const li = document.createElement("li");
      const sizeOk = file.size <= MAX_BYTES;
      const typeOk = ALLOWED_TYPES.has(file.type) || /\.(pdf|jpe?g|png|docx?)$/i.test(file.name);
      li.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)${
        !sizeOk ? " — too large" : !typeOk ? " — unsupported type" : ""
      }`;
      fileList.appendChild(li);
    }
  });

  uploadForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const files = Array.from(fileInput?.files || []);
    if (!files.length) return;

    for (const file of files) {
      if (file.size > MAX_BYTES) {
        uploadStatus.textContent = `${file.name} exceeds the 25 MB limit.`;
        return;
      }
    }

    uploadStatus.textContent = "Requesting secure upload links...";
    try {
      for (const file of files) {
        const presignRes = await fetch("/api/uploads/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type || "application/octet-stream",
            size: file.size,
          }),
        });
        if (!presignRes.ok) {
          uploadStatus.textContent = "Could not authorize upload. Check your login session.";
          return;
        }
        const { uploadUrl, headers = {} } = await presignRes.json();
        const putRes = await fetch(uploadUrl, {
          method: "PUT",
          headers,
          body: file,
        });
        if (!putRes.ok) {
          uploadStatus.textContent = `Upload failed for ${file.name}.`;
          return;
        }
      }
      uploadStatus.textContent = `Uploaded ${files.length} document(s) securely.`;
      uploadForm.reset();
      fileList.innerHTML = "";
    } catch {
      uploadStatus.textContent = "Upload backend is not connected yet.";
    }
  });

  setTab("login");
  checkSession();
})();