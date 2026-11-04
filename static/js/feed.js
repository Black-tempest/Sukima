document.addEventListener('DOMContentLoaded', () => {
    // 1. Vérifier si l'utilisateur est connecté
    const token = localStorage.getItem('sukima_token');
    const userStr = localStorage.getItem('sukima_user');

    if (!token || !userStr) {
        window.location.href = '/login';
        return;
    }

    let user = {};
    try { user = JSON.parse(userStr); } catch(e) {}

    // 2. Mettre à jour l'avatar avec la première lettre du nom
    const avatarDiv = document.getElementById('user-avatar-top');
    if (avatarDiv && user.display_name) {
        avatarDiv.textContent = user.display_name.charAt(0).toUpperCase();
    }

    // 3. Afficher des faux posts pour tester le design (Le Backend arrivera après)
    const container = document.getElementById('posts-container');
    container.innerHTML = ''; // On enlève le "Chargement..."

    const fakePosts = [
        {
            name: "Void Studio",
            handle: "@voidstudio",
            time: "Il y a 2 min",
            content: "Bienvenue sur Sukima ! Le réseau social de nouvelle génération est en cours de construction. 🚀",
            likes: 42,
            comments: 12
        },
        {
            name: "Adam",
            handle: "@adam_dev",
            content: "Le nouveau design du feed est incroyable ! J'adore le thème clair avec la barre de navigation flottante. ✨",
            time: "Il y a 1 h",
            likes: 128,
            comments: 5
        }
    ];

    fakePosts.forEach(post => {
        const postHTML = `
            <div class="post-card">
                <div class="post-header">
                    <div class="avatar-small">${post.name.charAt(0)}</div>
                    <div class="post-user-info">
                        <span class="post-user-name">${post.name}</span>
                        <span class="post-user-handle">${post.handle}</span>
                    </div>
                    <span class="post-time">${post.time}</span>
                </div>
                <div class="post-content">${post.content}</div>
                <div class="post-actions">
                    <button class="action-btn" onclick="showToast('Likes bientôt disponibles', 'info')">
                        <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                        ${post.likes}
                    </button>
                    <button class="action-btn" onclick="showToast('Commentaires bientôt disponibles', 'info')">
                        <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
                        ${post.comments}
                    </button>
                </div>
            </div>
        `;
        container.innerHTML += postHTML;
    });
});
