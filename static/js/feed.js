document.addEventListener('DOMContentLoaded', () => {
    // On met juste l'initiale de l'utilisateur
    const initial = 'A'; // En dur pour la maquette
    const avatarFeed = document.getElementById('user-avatar-feed');
    if (avatarFeed) avatarFeed.textContent = initial;

    // On injecte de faux posts pour la maquette
    const container = document.getElementById('posts-container');
    container.innerHTML = '';

    const fakePosts = [
        {
            id: 1,
            name: "Void Studio",
            handle: "@voidstudio",
            time: "Il y a 2 min",
            content: "Bienvenue sur Sukima ! Le réseau social de nouvelle génération est en cours de construction. 🚀",
            reactions: ["❤️", "🔥", "👍"],
            reactCount: 42
        },
        {
            id: 2,
            name: "Adam",
            handle: "@adam_dev",
            time: "Il y a 1 h",
            content: "Le nouveau design du feed est incroyable ! J'adore le thème clair avec les cartes NEXUS. ✨",
            reactions: ["😂", "❤️", "😮"],
            reactCount: 128
        }
    ];

    fakePosts.forEach((post, index) => {
        // Génération des emojis de réaction
        let reactsHTML = '';
        post.reactions.forEach(emoji => {
            reactsHTML += `<span>${emoji}</span>`;
        });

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
                        <button class="action-btn" onclick="showToast('Like !', 'success')">
                            <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                            <span>J'aime</span>
                        </button>
                        <button class="action-btn" onclick="showToast('Commentaires bientôt', 'info')">
                            <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
                        </button>
                    </div>
                    
                    <div class="reactions-group" style="background:#F2F2F7; padding:5px 10px; border-radius:12px; display:flex; gap:4px; align-items:center;">
                        ${reactsHTML}
                        <span style="font-size:12px; color:var(--muted); margin-left:4px;">${post.reactCount}</span>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += postHTML;
    });
});
