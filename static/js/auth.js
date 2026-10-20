function switchTab(type) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    const indicator = document.getElementById('tab-indicator');

    document.getElementById('auth-error').classList.add('hidden');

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
    if (input.type === 'password') {
        input.type = 'text';
        btn.style.opacity = '1';
    } else {
        input.type = 'password';
        btn.style.opacity = '0.5';
    }
}

async function handleAuth(event, type) {
    event.preventDefault();
    const btn = event.target.querySelector('.btn-primary');
    const originalHTML = btn.innerHTML;
    const errorDiv = document.getElementById('auth-error');
    
    errorDiv.classList.add('hidden');
    btn.innerHTML = `<svg class="spinner" viewBox="0 0 50 50" style="width:20px;height:20px;animation:rotate 1s linear infinite;"><circle cx="25" cy="25" r="20" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="80, 200" stroke-linecap="round"></circle></svg>`;
    btn.disabled = true;

    try {
        let endpoint, body;

        if (type === 'login') {
            endpoint = '/api/auth/login';
            body = {
                username: document.getElementById('login-id').value.trim(),
                password: document.getElementById('login-password').value
            };
        } else {
            endpoint = '/api/auth/register';
            body = {
                username: document.getElementById('reg-username').value.trim().toLowerCase(),
                email: document.getElementById('reg-email').value.trim().toLowerCase(),
                display_name: document.getElementById('reg-display').value.trim(),
                password: document.getElementById('reg-password').value
            };
        }

        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        
        const data = await res.json();

        if (!data.ok) {
            errorDiv.textContent = data.error || 'Une erreur est survenue';
            errorDiv.classList.remove('hidden');
            btn.innerHTML = originalHTML;
            btn.disabled = false;
            return;
        }

        btn.style.background = '#10b981'; 
        btn.innerHTML = `✓ Succès`;
        
        Sukima.saveAuth(data.token, data.user);
        
        setTimeout(() => {
            window.location.href = '/feed';
        }, 800);

    } catch (e) {
        errorDiv.textContent = 'Erreur réseau. Vérifie ta connexion.';
        errorDiv.classList.remove('hidden');
        btn.innerHTML = originalHTML;
        btn.disabled = false;
    }
}

const style = document.createElement('style');
style.innerHTML = `@keyframes rotate { 100% { transform: rotate(360deg); } }`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname === '/register') {
        switchTab('register');
    } else {
        switchTab('login');
    }
});
