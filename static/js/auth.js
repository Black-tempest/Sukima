let currentVerifId = null;
let calculatedAge = 0;
let isPhoneMode = false;

const countriesData = [
    { iso: "ML", name: "Mali", code: "+223" },
    { iso: "FR", name: "France", code: "+33" },
    { iso: "CI", name: "Côte d'Ivoire", code: "+225" },
    { iso: "SN", name: "Sénégal", code: "+221" },
    { iso: "BF", name: "Burkina Faso", code: "+226" },
    { iso: "NE", name: "Niger", code: "+227" },
    { iso: "TG", name: "Togo", code: "+228" },
    { iso: "BJ", name: "Bénin", code: "+229" },
    { iso: "CM", name: "Cameroun", code: "+237" },
    { iso: "MA", name: "Maroc", code: "+212" },
    { iso: "DZ", name: "Algérie", code: "+213" },
    { iso: "TN", name: "Tunisie", code: "+216" },
    { iso: "BE", name: "Belgique", code: "+32" },
    { iso: "CH", name: "Suisse", code: "+41" },
    { iso: "CA", name: "Canada", code: "+1" },
    { iso: "US", name: "États-Unis", code: "+1" },
    { iso: "GB", name: "Royaume-Uni", code: "+44" },
    { iso: "DE", name: "Allemagne", code: "+49" },
    { iso: "ES", name: "Espagne", code: "+34" },
    { iso: "IT", name: "Italie", code: "+39" },
    { iso: "PT", name: "Portugal", code: "+351" },
    { iso: "BR", name: "Brésil", code: "+55" },
    { iso: "CN", name: "Chine", code: "+86" },
    { iso: "JP", name: "Japon", code: "+81" },
    { iso: "IN", name: "Inde", code: "+91" },
    { iso: "AU", name: "Australie", code: "+61" }
];

function initCountrySelect() {
    const select = document.getElementById('country-code');
    if (!select) return;
    
    countriesData.sort((a, b) => a.name.localeCompare(b.name));

    countriesData.forEach(country => {
        const flagEmoji = String.fromCodePoint(...[...country.iso].map(c => 127397 + c.charCodeAt(0)));
        const option = document.createElement('option');
        option.value = country.code;
        option.textContent = `${flagEmoji} ${country.code}`;
        select.appendChild(option);
    });
}

function switchTab(type) {
    document.getElementById('auth-error').classList.add('hidden');
    document.getElementById('register-step-1').classList.remove('hidden');
    document.getElementById('register-step-1-5').classList.add('hidden');
    document.getElementById('register-step-2').classList.add('hidden');
    document.getElementById('google-section').classList.remove('hidden');
    document.getElementById('auth-tabs').classList.remove('hidden');

    if (type === 'login') {
        document.getElementById('tab-login').classList.add('active');
        document.getElementById('tab-register').classList.remove('active');
        document.getElementById('form-login').classList.add('active');
        document.getElementById('form-register').classList.remove('active');
        document.getElementById('tab-indicator').style.transform = 'translateX(0)';
    } else {
        document.getElementById('tab-register').classList.add('active');
        document.getElementById('tab-login').classList.remove('active');
        document.getElementById('form-register').classList.add('active');
        document.getElementById('form-login').classList.remove('active');
        document.getElementById('tab-indicator').style.transform = 'translateX(100%)';
    }
}

function togglePassword(btn) {
    const input = btn.parentElement.querySelector('input');
    if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/><path d="M3 3 L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
        btn.style.opacity = '1';
    } else {
        input.type = 'password';
        btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>';
        btn.style.opacity = '0.5';
    }
}

function toggleContactMethod(e) {
    e.preventDefault();
    isPhoneMode = !isPhoneMode;
    const input = document.getElementById('reg-contact');
    const icon = document.getElementById('contact-icon');
    const btn = document.getElementById('toggle-method-btn');
    const countrySelect = document.getElementById('country-code');
    
    if (isPhoneMode) {
        input.type = 'tel';
        input.placeholder = 'Numéro sans indicatif';
        input.value = '';
        icon.innerHTML = '📱';
        btn.textContent = 'Utiliser un email (Gmail)';
        countrySelect.classList.remove('hidden');
    } else {
        input.type = 'email';
        input.placeholder = 'Email (Gmail)';
        input.value = '';
        icon.innerHTML = '✉️';
        btn.textContent = 'Utiliser un numéro de téléphone (Telegram)';
        countrySelect.classList.add('hidden');
    }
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

function initDateSelects() {
    const daySelect = document.getElementById('birth-day');
    const monthSelect = document.getElementById('birth-month');
    const yearSelect = document.getElementById('birth-year');
    
    daySelect.innerHTML = '<option value="">Jour</option>';
    monthSelect.innerHTML = '<option value="">Mois</option>';
    yearSelect.innerHTML = '<option value="">Année</option>';

    const currentYear = new Date().getFullYear();
    for (let i = 1; i <= 31; i++) daySelect.innerHTML += `<option value="${i}">${i}</option>`;
    
    const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    months.forEach((m, i) => monthSelect.innerHTML += `<option value="${i + 1}">${m}</option>`);
    
    for (let i = currentYear; i >= currentYear - 110; i--) yearSelect.innerHTML += `<option value="${i}">${i}</option>`;

    [daySelect, monthSelect, yearSelect].forEach(sel => sel.addEventListener('change', calculateAge));
}

function calculateAge() {
    const d = parseInt(document.getElementById('birth-day').value);
    const m = parseInt(document.getElementById('birth-month').value);
    const y = parseInt(document.getElementById('birth-year').value);
    const ageDisplay = document.getElementById('age-display');

    if (!d || !m || !y) {
        ageDisplay.classList.add('hidden');
        calculatedAge = 0;
        return;
    }

    const today = new Date();
    const birthDate = new Date(y, m - 1, d);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;

    if (age < 13) {
        ageDisplay.innerHTML = "Désolé, tu dois avoir au moins 13 ans.";
        ageDisplay.style.color = "#ff4d6d";
        ageDisplay.style.background = "rgba(255, 77, 109, 0.1)";
        ageDisplay.classList.remove('hidden');
        calculatedAge = 0;
    } else {
        ageDisplay.innerHTML = `Âge : <strong>${age} ans</strong>`;
        ageDisplay.style.color = "#10b981";
        ageDisplay.style.background = "rgba(16, 185, 129, 0.1)";
        ageDisplay.classList.remove('hidden');
        calculatedAge = age;
    }
}

function goToStep2() {
    const username = document.getElementById('reg-username').value.trim();
    const contact = document.getElementById('reg-contact').value.trim();
    const display = document.getElementById('reg-display').value.trim();
    const pwd = document.getElementById('reg-password').value;

    if (!username || !contact || !display || !pwd) {
        showToast("Remplis tous les champs", "error");
        return;
    }

    document.getElementById('register-step-1').classList.add('hidden');
    document.getElementById('register-step-1-5').classList.remove('hidden');
    document.getElementById('google-section').classList.add('hidden');
}

async function requestOTP() {
    if (!calculatedAge || calculatedAge < 13) {
        showToast("Sélectionne une date de naissance valide (min 13 ans)", "error");
        return;
    }

    let contact = document.getElementById('reg-contact').value.trim();
    const method = isPhoneMode ? "phone" : "email";
    
    if (isPhoneMode) {
        const countryCode = document.getElementById('country-code').value;
        contact = countryCode + contact.replace(/\s+/g, '');
    }
    
    const errorDiv = document.getElementById('auth-error');
    errorDiv.classList.add('hidden');
    showToast("Génération du code...", "info");

    try {
        const res = await fetch('/api/auth/request-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contact: contact, method: method })
        });
        const data = await res.json();

        if (data.ok) {
            currentVerifId = data.verif_id;
            
            if (method === "phone" && data.tg_url) {
                document.getElementById('otp-instructions').innerHTML = `Clique sur le lien pour recevoir ton code sur <b>Telegram</b> :<br><a href="${data.tg_url}" target="_blank" style="color: #229ED9; font-weight: bold; font-size: 16px;">Ouvrir Telegram</a>`;
                window.open(data.tg_url, '_blank');
            } else {
                document.getElementById('otp-instructions').innerHTML = `Un code a été envoyé sur <b>${contact}</b> (Gmail).`;
            }

            document.getElementById('register-step-1-5').classList.add('hidden');
            document.getElementById('register-step-2').classList.remove('hidden');
            showToast("Code généré !", "success");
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

    let contact = document.getElementById('reg-contact').value.trim();
    const method = isPhoneMode ? "phone" : "email";
    
    if (isPhoneMode) {
        const countryCode = document.getElementById('country-code').value;
        contact = countryCode + contact.replace(/\s+/g, '');
    }

    try {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('reg-username').value.trim().toLowerCase(),
                contact: contact,
                method: method,
                age: calculatedAge,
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
        window.location.href = '/feed';

    } catch (e) {
        errorDiv.textContent = 'Erreur réseau';
        errorDiv.classList.remove('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initDateSelects();
    initCountrySelect();
    
    const token = localStorage.getItem('sukima_token');
    if (token && (window.location.pathname === '/login' || window.location.pathname === '/register' || window.location.pathname === '/')) {
        window.location.href = '/feed';
    }
});
