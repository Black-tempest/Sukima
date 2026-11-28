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
    const container = document.getElementById('toast-container');
    if (!container) return;

    let icon = '';
    if (type === 'success') {
        icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#10b981"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
    } else if (type === 'error') {
        icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#ff4d6d"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>';
    } else {
        icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#7c5cff"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>';
    }

    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = `<div class="toast-icon">${icon}</div><div class="toast-text">${message}</div>`;
    
    container.appendChild(toast);

    // Animation d'apparition
    setTimeout(() => toast.classList.add('show'), 10);

    // Disparition
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
};

Sukima.loadAuth();
window.Sukima = Sukima;
