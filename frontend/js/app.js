const Sukima = {
    token: null,
    user: null,
    loadAuth: function () {
        this.token = localStorage.getItem('sukima_token');
        try { this.user = JSON.parse(localStorage.getItem('sukima_user')); } catch(e) {}
    },
    saveAuth: function (token, user) {
        this.token = token; this.user = user;
        localStorage.setItem('sukima_token', token);
        localStorage.setItem('sukima_user', JSON.stringify(user));
    }
};

window.showToast = function (message, type = 'info') {
    let container = document.getElementById('toast-container');
    // Si le conteneur n'existe pas, on le crée dynamiquement
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    let icon = '';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '✕';
    else icon = 'ℹ';

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<div class="toast-icon">${icon}</div><div class="toast-text">${message}</div>`;
    
    container.appendChild(toast);

    // Animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Disparition après 3.5s
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
};

Sukima.loadAuth();
window.Sukima = Sukima;
