// L'URL de ton backend sur Render
const API_URL = "https://sukima-pc1t.onrender.com";

// 1. Intercepter toutes les requêtes pour les envoyer vers Render
const originalFetch = window.fetch;
window.fetch = function(url, options) {
    if (url.startsWith('/api/')) {
        url = API_URL + url;
    }
    return originalFetch(url, options);
};

// 2. Le Wake-Up Loader (L'écran de chargement)
document.addEventListener('DOMContentLoaded', async () => {
    const loaderHTML = `
        <div id="wakeup-loader" style="position:fixed;top:0;left:0;right:0;bottom:0;background:#080a10;z-index:9999;display:flex;align-items:center;justify-content:center;transition:opacity 0.5s ease;">
            <div style="text-align:center;width:80%;max-width:300px;">
                <div style="font-family:'Space Grotesk',sans-serif;font-size:32px;font-weight:700;color:#fff;margin-bottom:20px;letter-spacing:1px;">Suki<span style="color:#7c5cff;">ま</span></div>
                <div style="width:100%;height:6px;background:rgba(255,255,255,0.1);border-radius:10px;overflow:hidden;margin-bottom:15px;">
                    <div id="wakeup-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#7c5cff,#00d9ff);border-radius:10px;transition:width 0.3s ease;"></div>
                </div>
                <div id="wakeup-text" style="color:#a1a1aa;font-size:13px;font-weight:500;">Connexion au serveur...</div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', loaderHTML);

    const loader = document.getElementById('wakeup-loader');
    const bar = document.getElementById('wakeup-bar');
    const text = document.getElementById('wakeup-text');
    
    let percent = 0;
    let isAwake = false;

    const fakeProgress = setInterval(() => {
        if (percent < 95 && !isAwake) {
            percent += Math.random() * 3;
            if (percent > 95) percent = 95;
            bar.style.width = `${percent}%`;
            text.textContent = `Réveil du serveur... ${Math.floor(percent)}%`;
        }
    }, 200);

    const pingServer = async () => {
        try {
            const res = await fetch(`${API_URL}/api/health`);
            if (res.ok) {
                isAwake = true;
                clearInterval(fakeProgress);
                bar.style.width = '100%';
                text.textContent = 'Serveur prêt ! 100%';
                setTimeout(() => {
                    loader.style.opacity = '0';
                    setTimeout(() => loader.remove(), 500);
                }, 400);
            }
        } catch (e) {
            setTimeout(pingServer, 2000);
        }
    };
    pingServer();
}); 
