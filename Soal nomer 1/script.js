const form = document.getElementById('regForm');
const fullName = document.getElementById('fullName');
const email = document.getElementById('email');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const successMessage = document.getElementById('successMessage');

const errors = {
  fullName: document.getElementById('errFullName'),
  email: document.getElementById('errEmail'),
  password: document.getElementById('errPassword'),
  confirmPassword: document.getElementById('errConfirmPassword'),
};

function isEmailValid(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function showError(input, message) {
  input.classList.add('input-error');
  input.classList.remove('input-success');
  errors[input.id].textContent = message;
  input.setAttribute('aria-invalid', 'true');
}

function showSuccess(input) {
  input.classList.remove('input-error');
  input.classList.add('input-success');
  errors[input.id].textContent = '';
  input.setAttribute('aria-invalid', 'false');
}

function validateFullName() {
  const val = fullName.value.trim();
  if (!val) { showError(fullName, 'Nama lengkap harus diisi.'); return false; }
  if (val.length < 2) { showError(fullName, 'Nama terlalu pendek.'); return false; }
  showSuccess(fullName); return true;
}

function validateEmail() {
  const val = email.value.trim();
  if (!val) { showError(email, 'Email harus diisi.'); return false; }
  if (!isEmailValid(val)) { showError(email, 'Format email tidak valid.'); return false; }
  showSuccess(email); return true;
}

function validatePassword() {
  const val = password.value;
  if (!val) { showError(password, 'Password harus diisi.'); return false; }
  if (val.length < 8) { showError(password, 'Password minimal 8 karakter.'); return false; }
  showSuccess(password); return true;
}

function validateConfirmPassword() {
  const val = confirmPassword.value;
  if (!val) { showError(confirmPassword, 'Konfirmasi password harus diisi.'); return false; }
  if (val !== password.value) { showError(confirmPassword, 'Password dan konfirmasi tidak cocok.'); return false; }
  showSuccess(confirmPassword); return true;
}

fullName.addEventListener('input', validateFullName);
email.addEventListener('input', validateEmail);
password.addEventListener('input', () => {
  validatePassword();
  if (confirmPassword.value) validateConfirmPassword();
});
confirmPassword.addEventListener('input', validateConfirmPassword);

form.addEventListener('submit', function (e) {
  e.preventDefault();
  successMessage.style.display = 'none';

  const isValid = [
    validateFullName(),
    validateEmail(),
    validatePassword(),
    validateConfirmPassword()
  ].every(v => v);

  if (isValid) {
    const userData = {
      name: fullName.value.trim(),
      email: email.value.trim(),
      password: password.value
    };

    fetch("http://localhost:5000/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData)
    })
      .then(async res => {
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Terjadi kesalahan");
        }
        return res.json();
      })
      .then(data => {
        successMessage.style.display = 'block';
        successMessage.textContent = "Pendaftaran Berhasil (Nama: " + data.name + ")";
        form.reset();
        [fullName, email, password, confirmPassword].forEach(el => el.classList.remove('input-success'));
        loadUsers();
      })
      .catch(err => {
        alert("Gagal daftar: " + err.message);
      });
  } else {
    successMessage.style.display = 'none';
    const firstInvalid = document.querySelector('.input-error');
    if (firstInvalid) firstInvalid.focus();
  }
});

function loadUsers() {
  fetch("http://localhost:5000/users")
    .then(res => res.json())
    .then(users => renderUsers(users))
    .catch(err => console.error("❌ Error load users:", err));
}

function renderUsers(users) {
  const tbody = document.querySelector("#userTable tbody");
  tbody.innerHTML = "";

  users.forEach((user, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td><button class="btn-delete" data-id="${user.id}">Hapus</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      if (confirm("Yakin ingin menghapus data ini?")) {
        fetch(`http://localhost:5000/users/${id}`, { method: "DELETE" })
          .then(async res => {
            if (!res.ok) {
              const err = await res.json();
              throw new Error(err.error || "Gagal menghapus data");
            }
            return res.json();
          })
          .then(() => {
            alert("Data berhasil dihapus!");
            loadUsers();
          })
          .catch(err => {
            alert("Error: " + err.message);
          });
      }
    });
  });
}

document.getElementById("btnSearch").addEventListener("click", () => {
  const id = document.getElementById("searchId").value;
  if (!id) {
    alert("Masukkan ID terlebih dahulu!");
    return;
  }
  fetch(`http://localhost:5000/users/${id}`)
    .then(async res => {
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "User tidak ditemukan");
      }
      return res.json();
    })
    .then(user => {
      renderUsers([user]); 
    })
    .catch(err => {
      alert("Error: " + err.message);
    });
});

document.getElementById("btnReset").addEventListener("click", () => {
  document.getElementById("searchId").value = "";
  loadUsers();
});

loadUsers();
