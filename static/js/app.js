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
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
};
Sukima.loadAuth();
window.Sukima = Sukima;
