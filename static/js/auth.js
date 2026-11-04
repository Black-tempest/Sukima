let currentVerifId = null;
let currentContact = "";
let currentMethod = "email";
let calculatedAge = 0;
let isPhoneMode = false;
let selectedCountryCode = null; 
let selectedDate = { day: null, month: null, year: null };
let resendTimer = null;
let forgotMethod = "email";

const countriesData = [
    { iso: "AF", name: "Afghanistan", code: "+93" }, { iso: "ZA", name: "Afrique du Sud", code: "+27" }, { iso: "AL", name: "Albanie", code: "+355" }, { iso: "DZ", name: "Algérie", code: "+213" }, { iso: "DE", name: "Allemagne", code: "+49" }, { iso: "AD", name: "Andorre", code: "+376" }, { iso: "AO", name: "Angola", code: "+244" }, { iso: "SA", name: "Arabie Saoudite", code: "+966" }, { iso: "AR", name: "Argentine", code: "+54" }, { iso: "AM", name: "Arménie", code: "+374" }, { iso: "AU", name: "Australie", code: "+61" }, { iso: "AT", name: "Autriche", code: "+43" }, { iso: "AZ", name: "Azerbaïdjan", code: "+994" }, { iso: "BS", name: "Bahamas", code: "+1" }, { iso: "BH", name: "Bahreïn", code: "+973" }, { iso: "BD", name: "Bangladesh", code: "+880" }, { iso: "BB", name: "Barbade", code: "+1" }, { iso: "BE", name: "Belgique", code: "+32" }, { iso: "BZ", name: "Belize", code: "+501" }, { iso: "BJ", name: "Bénin", code: "+229" }, { iso: "BT", name: "Bhoutan", code: "+975" }, { iso: "BY", name: "Biélorussie", code: "+375" }, { iso: "BO", name: "Bolivie", code: "+591" }, { iso: "BA", name: "Bosnie-Herzégovine", code: "+387" }, { iso: "BW", name: "Botswana", code: "+267" }, { iso: "BR", name: "Brésil", code: "+55" }, { iso: "BN", name: "Brunei", code: "+673" }, { iso: "BG", name: "Bulgarie", code: "+359" }, { iso: "BF", name: "Burkina Faso", code: "+226" }, { iso: "BI", name: "Burundi", code: "+257" }, { iso: "KH", name: "Cambodge", code: "+855" }, { iso: "CM", name: "Cameroun", code: "+237" }, { iso: "CA", name: "Canada", code: "+1" }, { iso: "CV", name: "Cap-Vert", code: "+238" }, { iso: "CL", name: "Chili", code: "+56" }, { iso: "CN", name: "Chine", code: "+86" }, { iso: "CY", name: "Chypre", code: "+357" }, { iso: "CO", name: "Colombie", code: "+57" }, { iso: "KM", name: "Comores", code: "+269" }, { iso: "CG", name: "Congo-Brazzaville", code: "+242" }, { iso: "CD", name: "Congo-Kinshasa", code: "+243" }, { iso: "KP", name: "Corée du Nord", code: "+850" }, { iso: "KR", name: "Corée du Sud", code: "+82" }, { iso: "CR", name: "Costa Rica", code: "+506" }, { iso: "CI", name: "Côte d'Ivoire", code: "+225" }, { iso: "HR", name: "Croatie", code: "+385" }, { iso: "CU", name: "Cuba", code: "+53" }, { iso: "DK", name: "Danemark", code: "+45" }, { iso: "DJ", name: "Djibouti", code: "+253" }, { iso: "EG", name: "Égypte", code: "+20" }, { iso: "AE", name: "Émirats Arabes Unis", code: "+971" }, { iso: "EC", name: "Équateur", code: "+593" }, { iso: "ER", name: "Érythrée", code: "+291" }, { iso: "ES", name: "Espagne", code: "+34" }, { iso: "EE", name: "Estonie", code: "+372" }, { iso: "US", name: "États-Unis", code: "+1" }, { iso: "ET", name: "Éthiopie", code: "+251" }, { iso: "FJ", name: "Fidji", code: "+679" }, { iso: "FI", name: "Finlande", code: "+358" }, { iso: "FR", name: "France", code: "+33" }, { iso: "GA", name: "Gabon", code: "+241" }, { iso: "GM", name: "Gambie", code: "+220" }, { iso: "GE", name: "Géorgie", code: "+995" }, { iso: "GH", name: "Ghana", code: "+233" }, { iso: "GR", name: "Grèce", code: "+30" }, { iso: "GT", name: "Guatemala", code: "+502" }, { iso: "GN", name: "Guinée", code: "+224" }, { iso: "GQ", name: "Guinée équatoriale", code: "+240" }, { iso: "GW", name: "Guinée-Bissau", code: "+245" }, { iso: "HT", name: "Haïti", code: "+509" }, { iso: "HN", name: "Honduras", code: "+504" }, { iso: "HU", name: "Hongrie", code: "+36" }, { iso: "IN", name: "Inde", code: "+91" }, { iso: "ID", name: "Indonésie", code: "+62" }, { iso: "IQ", name: "Irak", code: "+964" }, { iso: "IR", name: "Iran", code: "+98" }, { iso: "IE", name: "Irlande", code: "+353" }, { iso: "IS", name: "Islande", code: "+354" }, { iso: "IL", name: "Israël", code: "+972" }, { iso: "IT", name: "Italie", code: "+39" }, { iso: "JM", name: "Jamaïque", code: "+1" }, { iso: "JP", name: "Japon", code: "+81" }, { iso: "JO", name: "Jordanie", code: "+962" }, { iso: "KZ", name: "Kazakhstan", code: "+7" }, { iso: "KE", name: "Kenya", code: "+254" }, { iso: "KG", name: "Kirghizistan", code: "+996" }, { iso: "KW", name: "Koweït", code: "+965" }, { iso: "LA", name: "Laos", code: "+856" }, { iso: "LS", name: "Lesotho", code: "+266" }, { iso: "LV", name: "Lettonie", code: "+371" }, { iso: "LB", name: "Liban", code: "+961" }, { iso: "LR", name: "Liberia", code: "+231" }, { iso: "LY", name: "Libye", code: "+218" }, { iso: "LI", name: "Liechtenstein", code: "+423" }, { iso: "LT", name: "Lituanie", code: "+370" }, { iso: "LU", name: "Luxembourg", code: "+352" }, { iso: "MK", name: "Macédoine du Nord", code: "+389" }, { iso: "MG", name: "Madagascar", code: "+261" }, { iso: "MY", name: "Malaisie", code: "+60" }, { iso: "MW", name: "Malawi", code: "+265" }, { iso: "MV", name: "Maldives", code: "+960" }, { iso: "ML", name: "Mali", code: "+223" }, { iso: "MT", name: "Malte", code: "+356" }, { iso: "MA", name: "Maroc", code: "+212" }, { iso: "MU", name: "Maurice", code: "+230" }, { iso: "MR", name: "Mauritanie", code: "+222" }, { iso: "MX", name: "Mexique", code: "+52" }, { iso: "MD", name: "Moldavie", code: "+373" }, { iso: "MC", name: "Monaco", code: "+377" }, { iso: "MN", name: "Mongolie", code: "+976" }, { iso: "ME", name: "Monténégro", code: "+382" }, { iso: "MZ", name: "Mozambique", code: "+258" }, { iso: "MM", name: "Myanmar", code: "+95" }, { iso: "NA", name: "Namibie", code: "+264" }, { iso: "NP", name: "Népal", code: "+977" }, { iso: "NI", name: "Nicaragua", code: "+505" }, { iso: "NE", name: "Niger", code: "+227" }, { iso: "NG", name: "Nigeria", code: "+234" }, { iso: "NO", name: "Norvège", code: "+47" }, { iso: "NZ", name: "Nouvelle-Zélande", code: "+64" }, { iso: "OM", name: "Oman", code: "+968" }, { iso: "UG", name: "Ouganda", code: "+256" }, { iso: "UZ", name: "Ouzbékistan", code: "+998" }, { iso: "PK", name: "Pakistan", code: "+92" }, { iso: "PA", name: "Panama", code: "+507" }, { iso: "PG", name: "Papouasie-Nouvelle-Guinée", code: "+675" }, { iso: "PY", name: "Paraguay", code: "+595" }, { iso: "NL", name: "Pays-Bas", code: "+31" }, { iso: "PE", name: "Pérou", code: "+51" }, { iso: "PH", name: "Philippines", code: "+63" }, { iso: "PL", name: "Pologne", code: "+48" }, { iso: "PT", name: "Portugal", code: "+351" }, { iso: "QA", name: "Qatar", code: "+974" }, { iso: "CF", name: "République Centrafricaine", code: "+236" }, { iso: "DO", name: "République Dominicaine", code: "+1" }, { iso: "CZ", name: "République Tchèque", code: "+420" }, { iso: "RO", name: "Roumanie", code: "+40" }, { iso: "GB", name: "Royaume-Uni", code: "+44" }, { iso: "RU", name: "Russie", code: "+7" }, { iso: "RW", name: "Rwanda", code: "+250" }, { iso: "KN", name: "Saint-Christophe-et-Niévès", code: "+1" }, { iso: "SM", name: "Saint-Marin", code: "+378" }, { iso: "VC", name: "Saint-Vincent-et-les-Grenadines", code: "+1" }, { iso: "LC", name: "Sainte-Lucie", code: "+1" }, { iso: "SV", name: "Salvador", code: "+503" }, { iso: "WS", name: "Samoa", code: "+685" }, { iso: "ST", name: "Sao Tomé-et-Principe", code: "+239" }, { iso: "SN", name: "Sénégal", code: "+221" }, { iso: "RS", name: "Serbie", code: "+381" }, { iso: "SC", name: "Seychelles", code: "+248" }, { iso: "SL", name: "Sierra Leone", code: "+232" }, { iso: "SG", name: "Singapour", code: "+65" }, { iso: "SK", name: "Slovaquie", code: "+421" }, { iso: "SI", name: "Slovénie", code: "+386" }, { iso: "SO", name: "Somalie", code: "+252" }, { iso: "SD", name: "Soudan", code: "+249" }, { iso: "SS", name: "Soudan du Sud", code: "+211" }, { iso: "LK", name: "Sri Lanka", code: "+94" }, { iso: "SE", name: "Suède", code: "+46" }, { iso: "CH", name: "Suisse", code: "+41" }, { iso: "SR", name: "Suriname", code: "+597" }, { iso: "SY", name: "Syrie", code: "+963" }, { iso: "TJ", name: "Tadjikistan", code: "+992" }, { iso: "TW", name: "Taïwan", code: "+886" }, { iso: "TZ", name: "Tanzanie", code: "+255" }, { iso: "TD", name: "Tchad", code: "+235" }, { iso: "TH", name: "Thaïlande", code: "+66" }, { iso: "TL", name: "Timor oriental", code: "+670" }, { iso: "TG", name: "Togo", code: "+228" }, { iso: "TO", name: "Tonga", code: "+676" }, { iso: "TT", name: "Trinité-et-Tobago", code: "+1" }, { iso: "TN", name: "Tunisie", code: "+216" }, { iso: "TM", name: "Turkménistan", code: "+993" }, { iso: "TR", name: "Turquie", code: "+90" }, { iso: "UA", name: "Ukraine", code: "+380" }, { iso: "UY", name: "Uruguay", code: "+598" }, { iso: "VU", name: "Vanuatu", code: "+678" }, { iso: "VE", name: "Venezuela", code: "+58" }, { iso: "VN", name: "Viêt Nam", code: "+84" }, { iso: "YE", name: "Yémen", code: "+967" }, { iso: "ZM", name: "Zambie", code: "+260" }, { iso: "ZW", name: "Zimbabwe", code: "+263" }
];

function getFlagEmoji(isoCode) { return String.fromCodePoint(...[...isoCode].map(c => 127397 + c.charCodeAt(0))); }
function openCountryModal() { document.getElementById('country-modal').classList.remove('hidden'); document.getElementById('country-search').value = ''; renderCountryList(countriesData); setTimeout(() => document.getElementById('country-search').focus(), 100); }
function closeCountryModal() { document.getElementById('country-modal').classList.add('hidden'); }
function filterCountries() { const search = document.getElementById('country-search').value.toLowerCase(); const filtered = countriesData.filter(c => c.name.toLowerCase().includes(search) || c.code.includes(search)); renderCountryList(filtered); }
function renderCountryList(countries) {
    const list = document.getElementById('country-list'); list.innerHTML = '';
    if (countries.length === 0) { list.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--text-3);">Aucun pays trouvé</div>'; return; }
    countries.sort((a, b) => a.name.localeCompare(b.name));
    countries.forEach(country => {
        const div = document.createElement('div'); div.className = 'country-item'; div.onclick = () => selectCountry(country);
        div.innerHTML = `<span class="flag">${getFlagEmoji(country.iso)}</span><span class="name">${country.name}</span><span class="code">${country.code}</span>`;
        list.appendChild(div);
    });
}
function selectCountry(country) { selectedCountryCode = country.code; document.getElementById('selected-flag').textContent = getFlagEmoji(country.iso); document.getElementById('selected-code').textContent = country.code; closeCountryModal(); }

function openDateModal() { document.getElementById('date-modal').classList.remove('hidden'); initDatePickers(); }
function closeDateModal() { document.getElementById('date-modal').classList.add('hidden'); }

function initDatePickers() {
    const daysCol = document.getElementById('picker-days'), monthsCol = document.getElementById('picker-months'), yearsCol = document.getElementById('picker-years');
    if (daysCol.children.length > 0) return;
    const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    const currentYear = new Date().getFullYear();
    for (let i = 1; i <= 31; i++) { const div = document.createElement('div'); div.className = 'picker-item'; div.textContent = i; daysCol.appendChild(div); }
    months.forEach((m) => { const div = document.createElement('div'); div.className = 'picker-item'; div.textContent = m; monthsCol.appendChild(div); });
    for (let i = currentYear; i >= currentYear - 110; i--) { const div = document.createElement('div'); div.className = 'picker-item'; div.textContent = i; yearsCol.appendChild(div); }
    selectedDate = { day: null, month: null, year: null };
    
    function setupColumn(col, type) {
        let scrollTimeout;
        col.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                const colRect = col.getBoundingClientRect(); const centerY = colRect.top + (colRect.height / 2);
                let closestItem = null; let minDistance = Infinity;
                Array.from(col.children).forEach(item => {
                    const itemRect = item.getBoundingClientRect(); const itemCenterY = itemRect.top + (itemRect.height / 2);
                    const distance = Math.abs(centerY - itemCenterY);
                    if (distance < minDistance) { minDistance = distance; closestItem = item; }
                    item.classList.remove('active');
                });
                if (closestItem) {
                    closestItem.classList.add('active');
                    if (type === 'day') selectedDate.day = parseInt(closestItem.textContent);
                    if (type === 'month') selectedDate.month = months.indexOf(closestItem.textContent) + 1;
                    if (type === 'year') selectedDate.year = parseInt(closestItem.textContent);
                }
            }, 100);
        });
    }
    setupColumn(daysCol, 'day'); setupColumn(monthsCol, 'month'); setupColumn(yearsCol, 'year');
    daysCol.scrollTop = 0; monthsCol.scrollTop = 0; yearsCol.scrollTop = 0;
}

function confirmDate() {
    if (!selectedDate.day || !selectedDate.month || !selectedDate.year) { showToast("Sélectionne une date complète", "error"); return; }
    const today = new Date(), birthDate = new Date(selectedDate.year, selectedDate.month - 1, selectedDate.day);
    let age = today.getFullYear() - birthDate.getFullYear(); const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    const dateDisplay = document.getElementById('date-display'), ageDisplay = document.getElementById('age-display');
    const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    dateDisplay.textContent = `${selectedDate.day} ${monthNames[selectedDate.month - 1]} ${selectedDate.year}`; dateDisplay.classList.add('active');
    if (age < 13) { ageDisplay.innerHTML = "Désolé, tu dois avoir au moins 13 ans."; ageDisplay.style.color = "#ff4d6d"; ageDisplay.style.background = "rgba(255, 77, 109, 0.1)"; ageDisplay.classList.remove('hidden'); calculatedAge = 0; }
    else { ageDisplay.innerHTML = `Âge : <strong>${age} ans</strong>`; ageDisplay.style.color = "#10b981"; ageDisplay.style.background = "rgba(16, 185, 129, 0.1)"; ageDisplay.classList.remove('hidden'); calculatedAge = age; }
    closeDateModal();
    }
function switchTab(type) {
    document.getElementById('auth-error').classList.add('hidden'); document.getElementById('register-step-1').classList.remove('hidden'); document.getElementById('register-step-1-5').classList.add('hidden'); document.getElementById('register-step-2').classList.add('hidden'); document.getElementById('google-section').classList.remove('hidden'); document.getElementById('auth-tabs').classList.remove('hidden');
    if (type === 'login') { document.getElementById('tab-login').classList.add('active'); document.getElementById('tab-register').classList.remove('active'); document.getElementById('form-login').classList.add('active'); document.getElementById('form-register').classList.remove('active'); document.getElementById('tab-indicator').style.transform = 'translateX(0)'; }
    else { document.getElementById('tab-register').classList.add('active'); document.getElementById('tab-login').classList.remove('active'); document.getElementById('form-register').classList.add('active'); document.getElementById('form-login').classList.remove('active'); document.getElementById('tab-indicator').style.transform = 'translateX(100%)'; }
}

function togglePassword(btn) {
    const input = btn.parentElement.querySelector('input');
    if (input.type === 'password') { input.type = 'text'; btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/><path d="M3 3 L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'; btn.style.opacity = '1'; }
    else { input.type = 'password'; btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>'; btn.style.opacity = '0.5'; }
}

function toggleContactMethod(e) {
    e.preventDefault(); isPhoneMode = !isPhoneMode;
    const input = document.getElementById('reg-contact'), icon = document.getElementById('contact-icon'), btn = document.getElementById('toggle-method-btn'), countryBtn = document.getElementById('country-btn');
    if (isPhoneMode) { input.type = 'tel'; input.placeholder = 'Ton numéro ici'; input.value = ''; icon.innerHTML = '📱'; btn.textContent = 'Utiliser un email (Gmail)'; countryBtn.classList.remove('hidden'); }
    else { input.type = 'email'; input.placeholder = 'Email (Gmail)'; input.value = ''; icon.innerHTML = '✉️'; btn.textContent = 'Utiliser un numéro de téléphone (Telegram)'; countryBtn.classList.add('hidden'); }
}

function goToStep2() {
    const username = document.getElementById('reg-username').value.trim(), contact = document.getElementById('reg-contact').value.trim(), display = document.getElementById('reg-display').value.trim(), pwd = document.getElementById('reg-password').value;
    if (!username || !contact || !display || !pwd) { showToast("Remplis tous les champs", "error"); return; }
    if (isPhoneMode && !selectedCountryCode) { showToast("Choisis ton indicatif pays", "error"); return; }
    document.getElementById('register-step-1').classList.add('hidden'); document.getElementById('register-step-1-5').classList.remove('hidden'); document.getElementById('google-section').classList.add('hidden');
}

async function requestOTP() {
    if (!calculatedAge || calculatedAge < 13) { showToast("Sélectionne une date de naissance valide (min 13 ans)", "error"); return; }
    let contact = document.getElementById('reg-contact').value.trim(); currentMethod = isPhoneMode ? "phone" : "email";
    if (isPhoneMode) { let cleanNum = contact.replace(/\s+/g, ''); if (cleanNum.startsWith(selectedCountryCode)) cleanNum = cleanNum.substring(selectedCountryCode.length); contact = selectedCountryCode + cleanNum; }
    currentContact = contact;
    const errorDiv = document.getElementById('auth-error'); errorDiv.classList.add('hidden'); showToast("Génération du code...", "info");
    try {
        const res = await fetch('/api/auth/request-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact: currentContact, method: currentMethod }) });
        const data = await res.json();
        if (data.ok) {
            currentVerifId = data.verif_id;
            if (currentMethod === "phone" && data.tg_url) { document.getElementById('otp-instructions').innerHTML = `Clique sur le lien pour recevoir ton code sur <b>Telegram</b> :<br><a href="${data.tg_url}" target="_blank" style="color: #229ED9; font-weight: bold; font-size: 16px;">Ouvrir Telegram</a>`; window.open(data.tg_url, '_blank'); }
            else { document.getElementById('otp-instructions').innerHTML = `Un code a été envoyé sur <b>${currentContact}</b> (Gmail).`; }
            document.getElementById('register-step-1-5').classList.add('hidden'); document.getElementById('register-step-2').classList.remove('hidden'); showToast("Code généré !", "success");
            startResendTimer();
        } else { showToast(data.error, "error"); }
    } catch (e) { showToast("Erreur réseau", "error"); }
}

function startResendTimer() {
    const btn = document.getElementById('resend-otp-btn');
    if (!btn) return;
    btn.classList.add('disabled');
    let timeLeft = 60;
    btn.textContent = `Renvoyer le code (${timeLeft}s)`;
    if (resendTimer) clearInterval(resendTimer);
    resendTimer = setInterval(() => {
        timeLeft--;
        btn.textContent = `Renvoyer le code (${timeLeft}s)`;
        if (timeLeft <= 0) {
            clearInterval(resendTimer);
            btn.textContent = `Renvoyer le code`;
            btn.classList.remove('disabled');
        }
    }, 1000);
}

async function resendOTP(e) {
    e.preventDefault();
    const btn = document.getElementById('resend-otp-btn');
    if (btn.classList.contains('disabled')) return;
    
    showToast("Envoi en cours...", "info");
    try {
        const res = await fetch('/api/auth/request-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact: currentContact, method: currentMethod }) });
        const data = await res.json();
        if (data.ok) {
            currentVerifId = data.verif_id;
            showToast("Nouveau code envoyé !", "success");
            startResendTimer();
        } else { showToast(data.error, "error"); }
    } catch (e) { showToast("Erreur réseau", "error"); }
}

async function verifyAndRegister() {
    const otp = document.getElementById('reg-otp').value.trim(), errorDiv = document.getElementById('auth-error'); errorDiv.classList.add('hidden');
    if (!otp) { showToast("Entre le code reçu", "error"); return; }
    try {
        const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: document.getElementById('reg-username').value.trim().toLowerCase(), contact: currentContact, method: currentMethod, age: calculatedAge, display_name: document.getElementById('reg-display').value.trim(), password: document.getElementById('reg-password').value, verif_id: currentVerifId, otp_code: otp }) });
        const data = await res.json();
        if (!data.ok) { errorDiv.textContent = data.error || 'Erreur'; errorDiv.classList.remove('hidden'); return; }
        localStorage.setItem('sukima_token', data.token); localStorage.setItem('sukima_user', JSON.stringify(data.user)); window.location.href = '/feed';
    } catch (e) { errorDiv.textContent = 'Erreur réseau'; errorDiv.classList.remove('hidden'); }
}

async function handleAuth(event, type) {
    event.preventDefault(); if (type === 'register') return;
    const btn = event.target.querySelector('.btn-primary'), originalHTML = btn.innerHTML, errorDiv = document.getElementById('auth-error');
    errorDiv.classList.add('hidden'); btn.innerHTML = `<span class="spinner">...</span>`; btn.disabled = true;
    try {
        const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: document.getElementById('login-id').value.trim(), password: document.getElementById('login-password').value }) });
        const data = await res.json();
        if (!data.ok) { errorDiv.textContent = data.error || 'Erreur'; errorDiv.classList.remove('hidden'); btn.innerHTML = originalHTML; btn.disabled = false; return; }
        btn.style.background = '#10b981'; btn.innerHTML = `✓ Succès`; localStorage.setItem('sukima_token', data.token); localStorage.setItem('sukima_user', JSON.stringify(data.user)); setTimeout(() => window.location.href = '/feed', 800);
    } catch (e) { errorDiv.textContent = 'Erreur réseau'; errorDiv.classList.remove('hidden'); btn.innerHTML = originalHTML; btn.disabled = false; }
}

function openForgotModal() {
    document.getElementById('forgot-modal').classList.remove('hidden');
    document.getElementById('forgot-step-1').classList.remove('hidden');
    document.getElementById('forgot-step-2').classList.add('hidden');
    document.getElementById('forgot-contact').value = '';
    document.getElementById('forgot-otp').value = '';
    document.getElementById('forgot-new-password').value = '';
}

function closeForgotModal() {
    document.getElementById('forgot-modal').classList.add('hidden');
}

async function requestForgotPassword() {
    const contact = document.getElementById('forgot-contact').value.trim();
    if (!contact) { showToast("Entre ton identifiant", "error"); return; }
    const isEmail = contact.includes('@');
    forgotMethod = isEmail ? "email" : "phone";

    showToast("Génération du code...", "info");
    try {
        const res = await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact: contact, method: forgotMethod }) });
        const data = await res.json();
        if (data.ok) {
            currentVerifId = data.verif_id;
            currentContact = contact;
            document.getElementById('forgot-step-1').classList.add('hidden');
            document.getElementById('forgot-step-2').classList.remove('hidden');
            if (forgotMethod === "phone" && data.tg_url) {
                document.getElementById('forgot-instructions').innerHTML = `Ouvre ce lien pour recevoir ton code sur <b>Telegram</b> :<br><a href="${data.tg_url}" target="_blank" style="color: #229ED9; font-weight: bold;">Ouvrir Telegram</a>`;
                window.open(data.tg_url, '_blank');
            } else {
                document.getElementById('forgot-instructions').innerHTML = `Un code a été envoyé sur <b>${contact}</b> (Gmail).`;
            }
        } else { showToast(data.error, "error"); }
    } catch (e) { showToast("Erreur réseau", "error"); }
}

async function resetPassword() {
    const otp = document.getElementById('forgot-otp').value.trim();
    const newPwd = document.getElementById('forgot-new-password').value;
    if (!otp || !newPwd) { showToast("Remplis tous les champs", "error"); return; }
    showToast("Mise à jour...", "info");
    try {
        const res = await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact: currentContact, method: forgotMethod, verif_id: currentVerifId, otp_code: otp, new_password: newPwd }) });
        const data = await res.json();
        if (data.ok) {
            showToast("Mot de passe réinitialisé !", "success");
            closeForgotModal();
        } else { showToast(data.error, "error"); }
    } catch (e) { showToast("Erreur réseau", "error"); }
}

async function handleGoogleLogin() {
    try {
        const res = await fetch('/api/auth/google/login');
        const data = await res.json();
        if (data.ok) {
            window.location.href = data.url;
        } else {
            showToast(data.error, "error");
        }
    } catch (e) {
        showToast("Erreur de connexion à Google", "error");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderCountryList(countriesData);
    const token = localStorage.getItem('sukima_token');
    if (token && (window.location.pathname === '/login' || window.location.pathname === '/register' || window.location.pathname === '/')) { window.location.href = '/feed'; }
});
