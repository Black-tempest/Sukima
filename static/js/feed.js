document.addEventListener('DOMContentLoaded', () => {
    // 1. Vérification de la session utilisateur
    const token = localStorage.getItem('sukima_token');
    const userStr = localStorage.getItem('sukima_user');
    if (!token || !userStr) { 
        window.location.href = '/login'; 
        return; 
    }

    let user = {};
    try { user = JSON.parse(userStr); } catch(e) {}

    // 2. Mise à jour de l'avatar de la Topbar
    const avatarDiv = document.getElementById('user-avatar-top');
    if (avatarDiv && user.display_name) {
        avatarDiv.textContent = user.display_name.charAt(0).toUpperCase();
    }

    // 3. Rendu des posts
    const container = document.getElementById('posts-container');
    container.innerHTML = ''; 

    const fakePosts = [
        {
            id: 1, name: "Void Studio", handle: "@voidstudio", time: "Il y a 2 min",
            content: "Bienvenue sur Sukima ! Le réseau social de nouvelle génération est en cours de construction. 🚀",
            reactions: { "❤️": 20, "🔥": 15, "👍": 7 }
        },
        {
            id: 2, name: "Adam", handle: "@adam_dev", time: "Il y a 1 h",
            content: "Le nouveau design du feed est incroyable ! J'adore le thème clair avec la barre de navigation flottante. ✨",
            reactions: { "😂": 50, "❤️": 30, "😮": 10 }
        },
        {
            id: 3, name: "Raijin", handle: "@raijin", time: "Il y a 3 h",
            content: "On lâche rien, l'interface devient de plus en plus folle chaque jour. 🔥",
            reactions: { "💙": 99, "🤣": 45, "😹": 20 }
        }
    ];

    fakePosts.forEach((post, index) => {
        // Génération du Top 3 des réactions
        let topReactionsHTML = '<div class="top-reactions">';
        Object.entries(post.reactions).slice(0, 3).forEach(([emoji, count]) => {
            topReactionsHTML += `<span>${emoji}</span>`;
        });
        const totalReacts = Object.values(post.reactions).reduce((a, b) => a + b, 0);
        topReactionsHTML += `<span style="margin-left:4px; font-size:12px; color:var(--text-4);">${totalReacts}</span></div>`;

        const postHTML = `
            <div class="post-card" style="animation-delay: ${index * 0.1}s;">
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
                    <div style="position: relative;">
                        <!-- Le bouton Like avec gestion du clic et de l'appui long -->
                        <button class="action-btn" id="btn-${post.id}"
                            onmousedown="startPressTimer(event, ${post.id})" 
                            onmouseup="cancelPressTimer(${post.id})" 
                            onmouseleave="cancelPressTimer(${post.id})"
                            ontouchstart="startPressTimer(event, ${post.id})"
                            ontouchend="cancelPressTimer(${post.id})">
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

    // --- GESTION FLUIDE DU SCROLL ---
    const feed = document.getElementById('main-feed');
    const topbar = document.getElementById('main-topbar');
    const navContainer = document.querySelector('.nav-container');
    let lastScrollTop = 0;
    let scrollTimeout;

    feed.addEventListener('scroll', () => {
        let scrollTop = feed.scrollTop;
        
        // Anti-clignotement : on attend que l'utilisateur ait scrollé de 15px
        if (Math.abs(lastScrollTop - scrollTop) <= 15) return;

        if (scrollTop > lastScrollTop && scrollTop > 60) {
            // Scroll vers le bas
            topbar.classList.add('scrolled');
            navContainer.classList.add('hidden-nav');
        } else if (scrollTop < lastScrollTop || scrollTop <= 60) {
            // Scroll vers le haut
            topbar.classList.remove('scrolled');
            navContainer.classList.remove('hidden-nav');
        }
        
        lastScrollTop = scrollTop;

        // Faire revenir la nav automatiquement quand on arrête de scroller
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            navContainer.classList.remove('hidden-nav');
        }, 800);
    });

    // Si on touche l'écran, on fait revenir la nav
    feed.addEventListener('touchstart', () => {
        navContainer.classList.remove('hidden-nav');
    });
});
// --- LOGIQUE DES RÉACTIONS (Appui long & Clic) ---
let pressTimer = null;
let isLongPress = false;

function startPressTimer(e, postId) {
    isLongPress = false;
    const menu = document.getElementById(`menu-${postId}`);
    
    pressTimer = setTimeout(() => {
        isLongPress = true;
        // Fermer les autres menus ouverts s'il y en a
        document.querySelectorAll('.reaction-menu').forEach(m => m.classList.remove('active'));
        
        if (menu) menu.classList.add('active');
        // Petite vibration si supportée (retour haptique)
        if (navigator.vibrate) navigator.vibrate(50);
    }, 400); // 400ms pour déclencher l'appui long
}

function cancelPressTimer(postId) {
    clearTimeout(pressTimer);
    const menu = document.getElementById(`menu-${postId}`);
    const btn = document.getElementById(`btn-${postId}`);

    // Si on relâche AVANT les 400ms, c'est un clic simple (Like par défaut)
    if (!isLongPress) {
        toggleDefaultLike(btn, postId);
    }
}

// Fermer le menu si on clique n'importe où ailleurs sur l'écran
document.addEventListener('click', (e) => {
    if (!e.target.closest('.reaction-menu') && !e.target.closest('.action-btn')) {
        document.querySelectorAll('.reaction-menu').forEach(m => m.classList.remove('active'));
    }
});

function addReaction(postId, emoji) {
    const menu = document.getElementById(`menu-${postId}`);
    if (menu) menu.classList.remove('active');

    const btn = document.getElementById(`btn-${postId}`);
    // On remplace le contenu par l'emoji choisi
    btn.innerHTML = `<span style="font-size:18px;">${emoji}</span> <span class="like-count" style="color:var(--primary);">1</span>`;
    
    // Animation "Pop" sur le bouton
    btn.style.transform = 'scale(1.2)';
    setTimeout(() => btn.style.transform = 'scale(1)', 150);

    if (navigator.vibrate) navigator.vibrate(20);
    showToast(`Réaction ${emoji} ajoutée !`, 'success');
}

function toggleDefaultLike(btn, postId) {
    // Si le bouton contient déjà une réaction (qu'on a un span avec font-size:18px)
    if (btn.querySelector('span[style*="font-size:18px"]')) {
        // On retire le like
        btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span class="like-count">J'aime</span>`;
        btn.classList.remove('liked');
    } else {
        // On met un like par défaut (❤️)
        btn.innerHTML = `<span style="font-size:18px;">❤️</span> <span class="like-count" style="color:var(--primary);">1</span>`;
        btn.classList.add('liked');
        if (navigator.vibrate) navigator.vibrate(20);
    }
        }
