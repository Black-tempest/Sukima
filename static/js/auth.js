let currentVerifId = null;

function switchTab(type) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    const indicator = document.getElementById('tab-indicator');

    document.getElementById('auth-error').classList.add('hidden');
    document.getElementById('register-step-1').classList.remove('hidden');
    document.getElementById('register-step-2').classList.add('hidden');
    document.getElementById('register-step-3').classList.add('hidden');
    document.getElementById('google-section').classList.remove('hidden');

    if (type === 'login') {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        formLogin.classList.add('active');
        formRegister.classList.remove('active');
        indicator.style.transform = 'translateX(0)';
    } else {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        formRegister.classList.add('active');
        formLogin.classList.remove('active');
        indicator.style.transform = 'translateX(100%)';
    }
}

function togglePassword(btn) {
    const input = btn.parentElement.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
    btn.style.opacity = input.type === 'text' ? '1' : '0.5';
}

async function handleAuth(event, type) {
    event.preventDefault();
    if (type === 'register') return;

    const btn = event.target.querySelector('.btn-primary');
    const originalHTML = btn.innerHTML;
    const errorDiv = document.getElementById('auth-error');
    
    errorDiv.classList.add('hidden');
    btn.innerHTML = `<span class="spinner">...</span>`;
    btn.disabled = true;

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('login-id').value.trim(),
                password: document.getElementById('login-password').value
            })
        });
        
        const data = await res.json();

        if (!data.ok) {
            errorDiv.textContent = data.error || 'Erreur';
            errorDiv.classList.remove('hidden');
            btn.innerHTML = originalHTML;
            btn.disabled = false;
            return;
        }

        btn.style.background = '#10b981'; 
        btn.innerHTML = `✓ Succès`;
        localStorage.setItem('sukima_token', data.token);
        localStorage.setItem('sukima_user', JSON.stringify(data.user));
        setTimeout(() => window.location.href = '/feed', 800);

    } catch (e) {
        errorDiv.textContent = 'Erreur réseau';
        errorDiv.classList.remove('hidden');
        btn.innerHTML = originalHTML;
        btn.disabled = false;
    }
}

async function requestOTP() {
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const age = document.getElementById('reg-age').value;
    const pwd = document.getElementById('reg-password').value;
    const errorDiv = document.getElementById('auth-error');

    if (!email || !phone || !age || !pwd) {
        showToast("Remplis tous les champs", "error");
        return;
    }

    errorDiv.classList.add('hidden');
    showToast("Génération du code en cours...", "info");

    try {
        const res = await fetch('/api/auth/request-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contact: email })
        });
        const data = await res.json();

        if (data.ok) {
            currentVerifId = data.verif_id;
            document.getElementById('otp-contact-display').textContent = email;
            document.getElementById('register-step-1').classList.add('hidden');
            document.getElementById('register-step-2').classList.remove('hidden');
            document.getElementById('google-section').classList.add('hidden');
            showToast("Code envoyé par email !", "success");
        } else {
            showToast(data.error, "error");
        }
    } catch (e) {
        showToast("Erreur réseau", "error");
    }
}

async function verifyAndRegister() {
    const otp = document.getElementById('reg-otp').value.trim();
    const errorDiv = document.getElementById('auth-error');
    errorDiv.classList.add('hidden');

    if (!otp) {
        showToast("Entre le code reçu", "error");
        return;
    }

    try {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('reg-username').value.trim().toLowerCase(),
                email: document.getElementById('reg-email').value.trim().toLowerCase(),
                phone: document.getElementById('reg-phone').value.trim(),
                age: parseInt(document.getElementById('reg-age').value),
                display_name: document.getElementById('reg-display').value.trim(),
                password: document.getElementById('reg-password').value,
                verif_id: currentVerifId,
                otp_code: otp
            })
        });
        const data = await res.json();

        if (!data.ok) {
            errorDiv.textContent = data.error || 'Erreur';
            errorDiv.classList.remove('hidden');
            return;
        }

        localStorage.setItem('sukima_token', data.token);
        localStorage.setItem('sukima_user', JSON.stringify(data.user));
        
        // Passage à l'étape 3 (Telegram)
        document.getElementById('register-step-2').classList.add('hidden');
        document.getElementById('register-step-3').classList.remove('hidden');
        document.getElementById('auth-tabs').classList.add('hidden');

    } catch (e) {
        errorDiv.textContent = 'Erreur réseau';
        errorDiv.classList.remove('hidden');
    }
}

async function linkTelegram() {
    try {
        const res = await fetch('/api/auth/telegram-link', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + localStorage.getItem('sukima_token')
            }
        });
        const data = await res.json();

        if (data.ok) {
            window.open(data.url, '_blank');
            showToast("Suis les instructions sur Telegram, puis reviens ici.", "info");
        } else {
            showToast(data.error, "error");
        }
    } catch (e) {
        showToast("Erreur réseau", "error");
    }
}

// Redirection si déjà connecté
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('sukima_token');
    if (token && (window.location.pathname === '/login' || window.location.pathname === '/register' || window.location.pathname === '/')) {
        window.location.href = '/feed';
    }
});
