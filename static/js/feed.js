document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('sukima_token');
    const userStr = localStorage.getItem('sukima_user');
    if (!token || !userStr) { window.location.href = '/login'; return; }

    let user = {};
    try { user = JSON.parse(userStr); } catch(e) {}
    
    // Initiale de l'utilisateur
    const initial = user.display_name ? user.display_name.charAt(0).toUpperCase() : 'A';
    const avatars = document.querySelectorAll('.nexus-avatar, .nexus-avatar-small');
    avatars.forEach(a => a.textContent = initial);

    const container = document.getElementById('posts-container');
    container.innerHTML = ''; 

    const fakePosts = [
        { id: 1, name: "Void Studio", handle: "@voidstudio", time: "2 min", content: "Bienvenue sur Sukima ! Le réseau social de nouvelle génération est en cours de construction. 🚀", reactions: { "❤️": 20, "🔥": 15, "👍": 7 } },
        { id: 2, name: "Adam", handle: "@adam_dev", time: "1 h", content: "Le nouveau design du feed est incroyable ! J'adore le thème sombre avec les effets de lumière. ✨", reactions: { "😂": 50, "❤️": 30, "😮": 10 } }
    ];

    fakePosts.forEach((post, index) => {
        let reactionsHTML = '<div class="reactions-group">';
        Object.entries(post.reactions).slice(0, 3).forEach(([emoji, count]) => {
            reactionsHTML += `<span>${emoji}</span>`;
        });
        const totalReacts = Object.values(post.reactions).reduce((a, b) => a + b, 0);
        reactionsHTML += `<span class="count">${totalReacts}</span></div>`;

        const postHTML = `
            <div class="post-card" style="animation-delay: ${index * 0.1}s;">
                <div class="post-header">
                    <div class="nexus-avatar-small">${post.name.charAt(0)}</div>
                    <div class="post-user-info">
                        <span class="post-user-name">${post.name}</span>
                        <span class="post-user-handle">${post.handle}</span>
                    </div>
                    <span class="post-time">${post.time}</span>
                </div>
                <div class="post-content">${post.content}</div>
                
                <div class="post-actions">
                    <div style="display:flex; gap:10px; align-items:center;">
                        <div style="position: relative;">
                            <button class="action-btn" id="btn-${post.id}"
                                onmousedown="startPressTimer(event, ${post.id})" 
                                onmouseup="cancelPressTimer(${post.id}, event)" 
                                onmouseleave="cancelPressTimer(${post.id}, event)"
                                ontouchstart="startPressTimer(event, ${post.id})"
                                ontouchend="cancelPressTimer(${post.id}, event)">
                                <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                                <span class="like-count">J'aime</span>
                            </button>
                            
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
                        <button class="action-btn" onclick="showToast('Commentaires bientôt', 'info')">
                            <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
                        </button>
                    </div>
                    
                    ${reactionsHTML}
                </div>
            </div>
        `;
        container.innerHTML += postHTML;
    });
});

// --- LOGIQUE DES RÉACTIONS ---
let pressTimer = null;
let isLongPress = false;

function startPressTimer(e, postId) {
    isLongPress = false;
    const menu = document.getElementById(`menu-${postId}`);
    pressTimer = setTimeout(() => {
        isLongPress = true;
        document.querySelectorAll('.reaction-menu').forEach(m => m.classList.remove('active'));
        if (menu) menu.classList.add('active');
        if (navigator.vibrate) navigator.vibrate(50);
    }, 400);
}

function cancelPressTimer(postId, event) {
    clearTimeout(pressTimer);
    const menu = document.getElementById(`menu-${postId}`);
    const btn = document.getElementById(`btn-${postId}`);
    if (!isLongPress) toggleDefaultLike(btn, postId);
}

document.addEventListener('click', (e) => {
    if (!e.target.closest('.reaction-menu') && !e.target.closest('.action-btn')) {
        document.querySelectorAll('.reaction-menu').forEach(m => m.classList.remove('active'));
    }
});

function addReaction(postId, emoji) {
    const menu = document.getElementById(`menu-${postId}`);
    if (menu) menu.classList.remove('active');
    const btn = document.getElementById(`btn-${postId}`);
    btn.innerHTML = `<span style="font-size:16px;">${emoji}</span> <span class="like-count">1</span>`;
    btn.classList.add('liked');
    if (navigator.vibrate) navigator.vibrate(20);
    showToast(`Réaction ${emoji} ajoutée !`, 'success');
}

function toggleDefaultLike(btn, postId) {
    if (btn.querySelector('span[style*="font-size:16px"]')) {
        btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span class="like-count">J'aime</span>`;
        btn.classList.remove('liked');
    } else {
        btn.innerHTML = `<span style="font-size:16px;">❤️</span> <span class="like-count">1</span>`;
        btn.classList.add('liked');
        if (navigator.vibrate) navigator.vibrate(20);
    }
}
