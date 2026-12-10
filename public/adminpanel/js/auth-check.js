// adminpanel/js/auth-check.js
// Ask the server whether the session cookie is valid; otherwise go to login.

const showPage = () => {
    if (document.body) {
        document.body.style.display = 'block';
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            document.body.style.display = 'block';
        });
    }
};

fetch('/api/auth/me', { credentials: 'same-origin' })
    .then((res) => {
        if (res.ok) showPage();
        else window.location.href = 'login.html';
    })
    .catch((err) => {
        console.error('Auth check failed:', err);
        window.location.href = 'login.html';
    });
