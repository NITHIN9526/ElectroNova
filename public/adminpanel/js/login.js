// adminpanel/js/login.js

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const submitBtn = document.getElementById('login-btn');
    const loaderContainer = document.getElementById('login-loader');

    // Check if already logged in
    fetch('/api/auth/me', { credentials: 'same-origin' }).then((res) => {
        if (res.ok) window.location.href = 'index.html';
    }).catch(() => {});

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        submitBtn.disabled = true;
        loaderContainer.style.display = 'flex';

        const email = emailInput.value;
        const password = passwordInput.value;

        let error = null;
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                error = { message: body.error || 'Login failed' };
            }
        } catch (err) {
            error = { message: 'Network error. Please try again.' };
        }

        if (error) {
            showToast(error.message, "error");
            submitBtn.disabled = false;
            loaderContainer.style.display = 'none';
        } else {
            showToast("Login successful! Redirecting...", "success");
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    });
});

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast';
    toast.classList.add(type);
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}
