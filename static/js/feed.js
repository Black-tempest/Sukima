document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('sukima_token');
    const userStr = localStorage.getItem('sukima_user');
    if (!token || !userStr) { window.location.href = '/login'; return; }

    let user = {};
    try { user = JSON.parse(userStr); } catch(e) {}

    const avatarDiv = document.getElementById('user-avatar-top');
    if (avatarDiv && user.display_name) avatarDiv.textContent = user.display_name.charAt(0).toUpperCase();

    const container = document.getElementById('posts-container');
    container.innerHTML = ''; 

    // Données simulées avec un dictionnaire de réactions
    const fakePosts = [
        {
            id: 1, name: "Void Studio", handle: "@voidstudio", time: "Il y a 2 min",
            content: "Bienvenue sur Sukima ! Le réseau social de nouvelle génération est en cours de construction. 🚀",
            reactions: { "❤️": 20, "🔥": 15, "👍": 7 } // Top 3 simulé
        },
        {
            id: 2, name: "Adam", handle: "@adam_dev", time: "Il y a 1 h",
            content: "Le nouveau design du feed est incroyable ! J'adore le thème clair avec la barre de navigation flottante. ✨",
            reactions: { "😂": 50, "❤️": 30, "😮": 10 } // Top 3 simulé
        }
    ];

    fakePosts.forEach((post, index) => {
        // On génère le HTML du Top 3
        let topReactionsHTML = '<div class="top-reactions">';
        Object.entries(post.reactions).slice(0, 3).forEach(([emoji, count]) => {
            topReactionsHTML += `<span title="${count} réactions">${emoji}</span>`;
        });
        // On ajoute le total
        const totalReacts = Object.values(post.reactions).reduce((a, b) => a + b, 0);
        topReactionsHTML += `<span style="margin-left:4px; font-size:12px; color:var(--text-4);">${totalReacts}</span></div>`;

        const postHTML = `
            <div class="post-card" style="animation-delay: ${index * 0.15}s;">
                <div class="post-header">
                    <div class="avatar-ring"><div class="avatar-small">${post.name.charAt(0)}</div></div>
                    <div class="post-user-info">
                        <span class="post-user-name">${post.name}</span>
                        <span class="post-user-handle">${post.handle}</span>
                    </div>
                    <span class="post-time">${post.time}</span>
                </div>
                <div class="post-content">${post.content}</div>
                
                <div class="post-actions">
                    <!-- Bouton Like avec Menu d'appui long -->
                    <div style="position: relative;">
                        <button class="action-btn" 
                            onmousedown="startPressTimer(event, this)" 
                            onmouseup="cancelPressTimer(event, this)" 
                            onmouseleave="cancelPressTimer(event, this)"
                            ontouchstart="startPressTimer(event, this)"
                            ontouchend="cancelPressTimer(event, this)">
                            <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                            <span class="like-count">J'aime</span>
                        </button>
                        
                        <!-- Le menu des réactions -->
                        <div class="reaction-menu" id="menu-${post.id}">
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '❤️')">❤️</div>
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '😂')">😂</div>
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '🤣')">🤣</div>
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '😹')">😹</div>
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '💙')">💙</div>
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '👍')">👍</div>
                            <div class="reaction-emoji" onclick="addReaction(${post.id}, '👎')">👎</div>
                        </div>
                    </div>

                    ${topReactionsHTML}

                    <button class="action-btn" onclick="showToast('Commentaires bientôt disponibles', 'info')">
                        <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
                    </button>
                </div>
            </div>
        `;
        container.innerHTML += postHTML;
    });

    // Topbar Scroll
    const feed = document.getElementById('main-feed');
    const topbar = document.getElementById('main-topbar');
    let lastScrollTop = 0;
    feed.addEventListener('scroll', () => {
        let scrollTop = feed.scrollTop;
        if (scrollTop > lastScrollTop && scrollTop > 50) topbar.classList.add('scrolled');
        else topbar.classList.remove('scrolled');
        lastScrollTop = scrollTop;
    });
});
// --- LOGIQUE DES RÉACTIONS ---
let pressTimer = null;
let isLongPress = false;

function startPressTimer(e, btn) {
    isLongPress = false;
    // On récupère l'ID du post à partir du menu associé
    const menu = btn.nextElementSibling;
    
    pressTimer = setTimeout(() => {
        isLongPress = true;
        if (menu) menu.classList.add('active');
        // Petit retour haptique si supporté
        if (navigator.vibrate) navigator.vibrate(50);
    }, 500); // 500ms pour déclencher l'appui long
}

function cancelPressTimer(e, btn) {
    clearTimeout(pressTimer);
    
    const menu = btn.nextElementSibling;
    if (menu) menu.classList.remove('active');

    // Si ce n'était pas un appui long, c'est un clic simple (Like par défaut)
    if (!isLongPress) {
        const postId = menu.id.split('-')[1];
        toggleDefaultLike(btn, postId);
    }
}

function addReaction(postId, emoji) {
    // Fermer le menu
    const menu = document.getElementById(`menu-${postId}`);
    if (menu) menu.classList.remove('active');

    // Mettre à jour le bouton principal avec l'emoji choisi
    const btn = menu.previousElementSibling;
    btn.innerHTML = `<span style="font-size:18px;">${emoji}</span> <span class="like-count" style="color:var(--primary);">1</span>`;
    
    // Animation "Pop" sur le bouton
    btn.style.transform = 'scale(1.2)';
    setTimeout(() => btn.style.transform = 'scale(1)', 150);

    // Dans une vraie app, on enverrait la réaction au backend ici
    showToast(`Réaction ${emoji} ajoutée !`, 'success');
}

function toggleDefaultLike(btn, postId) {
    // Si le bouton contient déjà un emoji, on le retire (unlike)
    if (btn.querySelector('span[style*="font-size:18px"]')) {
        btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span class="like-count">J'aime</span>`;
        btn.classList.remove('liked');
    } else {
        // Sinon, on met un like par défaut (❤️)
        btn.innerHTML = `<span style="font-size:18px;">❤️</span> <span class="like-count" style="color:var(--primary);">1</span>`;
        btn.classList.add('liked');
        if (navigator.vibrate) navigator.vibrate(20);
    }
        }
