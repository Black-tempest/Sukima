document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('sukima_token');
    const userStr = localStorage.getItem('sukima_user');
    
    // Redirection si pas connecté
    if (!token || !userStr) { window.location.href = 'index.html'; return; }

    let user = {};
    try { user = JSON.parse(userStr); } catch(e) {}
    
    // Mettre l'initiale de l'utilisateur dans les avatars
    const initial = user.display_name ? user.display_name.charAt(0).toUpperCase() : 'A';
    // Ici on pourrait remplacer les images par défaut par de vraies photos, mais on garde les initiales pour l'instant
    const avatarComposer = document.querySelector('.composer > .avatar-img');
    if(avatarComposer) {
        // Si tu veux mettre la photo de profil plus tard, c'est ici
    }

    const container = document.querySelector('.posts-list');
    const publishBtn = document.querySelector('.publish-btn');
    const textarea = document.querySelector('.composer textarea');

    // --- CHARGEMENT DES POSTS ---
    async function loadFeed() {
        try {
            const res = await fetch('/api/posts');
            const data = await res.json();
            
            if (!data.ok) { 
                container.innerHTML = '<div style="color:red; padding:20px;">Erreur de chargement</div>'; 
                return; 
            }

            if (data.posts.length === 0) {
                container.innerHTML = '<div style="text-align:center; color:var(--ink-soft); padding:20px; font-family:var(--font-serif);">Aucun post pour le moment. Sois le premier !</div>';
                return;
            }

            container.innerHTML = '';
            
            data.posts.forEach((post, index) => {
                // Calcul du temps (simplifié)
                const minutes = Math.floor((Date.now() - post.created_at) / 60000);
                const timeAgo = minutes < 1 ? "À l'instant" : (minutes < 60 ? `il y a ${minutes} min` : `il y a ${Math.floor(minutes/60)} h`);

                // On met la classe "post-featured" au premier post s'il y en a un
                const isFeatured = index === 0;
                const featuredClass = isFeatured ? 'post-featured' : '';

                // Le tag "À LA UNE" n'apparaît que si c'est le post featured
                const tagHTML = isFeatured ? `<div class="post-tag">À LA UNE</div>` : '';

                const postHTML = `
                    <article class="post-card ${featuredClass}">
                        <div class="post-header">
                            <span class="avatar-bg peach">${post.author.display_name.charAt(0)}</span>
                            <div class="post-author">
                                <b>${post.author.display_name}</b>
                                <span>@${post.author.username} · ${timeAgo}</span>
                            </div>
                            ${tagHTML}
                            ${!isFeatured ? '<button class="more-btn">•••</button>' : ''}
                        </div>
                        <p class="post-copy">${post.content}</p>
                        
                        <div class="post-actions">
                            <button class="action-btn like-btn" data-id="${post.id}">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg> 
                                <span class="like-count">0</span>
                            </button>
                            <button class="action-btn">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg> 0
                            </button>
                            <button class="action-btn share-btn">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Partager
                            </button>
                            <button class="action-btn bookmark-btn">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                            </button>
                        </div>
                    </article>
                `;
                container.innerHTML += postHTML;
            });
        } catch (e) {
            container.innerHTML = '<div style="color:red; padding:20px;">Erreur réseau</div>';
        }
    }

    // --- CRÉATION D'UN POST ---
    if (publishBtn) {
        publishBtn.addEventListener('click', async () => {
            const content = textarea.value.trim();
            if (!content) return;

            // On change le texte du bouton pour faire patienter
            const originalText = publishBtn.innerHTML;
            publishBtn.innerHTML = 'Publication...';
            publishBtn.disabled = true;

            try {
                const res = await fetch('/api/posts', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ content: content })
                });
                const data = await res.json();
                
                if (data.ok) {
                    textarea.value = ''; // On vide le champ
                    loadFeed(); // On recharge le feed
                    showToast('Post publié !', 'success');
                } else {
                    showToast(data.error || 'Erreur', 'error');
                }
            } catch (e) {
                showToast('Erreur réseau', 'error');
            } finally {
                publishBtn.innerHTML = originalText;
                publishBtn.disabled = false;
            }
        });
    }

    // --- GESTION DES LIKES (Effet visuel uniquement pour l'instant) ---
    container.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.like-btn');
        if (!likeBtn) return;

        const countSpan = likeBtn.querySelector('.like-count');
        let count = parseInt(countSpan.textContent);
        
        if (likeBtn.classList.contains('liked')) {
            likeBtn.classList.remove('liked');
            countSpan.textContent = count - 1;
            likeBtn.style.color = 'var(--ink-soft)';
            likeBtn.querySelector('svg').style.fill = 'none';
        } else {
            likeBtn.classList.add('liked');
            countSpan.textContent = count + 1;
            likeBtn.style.color = 'var(--signal)';
            likeBtn.querySelector('svg').style.fill = 'var(--signal)';
        }
    });

    // Lancer le chargement au démarrage
    loadFeed();
});
