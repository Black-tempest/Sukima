import os
import requests
from utils import log

FROM_EMAIL = os.environ.get("MAIL_EMAIL", "").strip()
BREVO_API_KEY = os.environ.get("BREVO_API_KEY", "").strip()

def send_verification_code(to_email, code):
    if not BREVO_API_KEY or not FROM_EMAIL:
        log("ERREUR: BREVO_API_KEY ou MAIL_EMAIL non configuré dans Render")
        return False

    url = "https://api.brevo.com/v3/smtp/email"
    headers = {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json"
    }

    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #08080f; color: #f0f0f8; padding: 20px;">
        <div style="max-width: 400px; margin: 0 auto; background: #0d0d18; padding: 30px; border-radius: 10px; border: 1px solid #23233a;">
            <h2 style="color: #7c5cff; text-align: center;">Sukima</h2>
            <p>Bienvenue ! Voici ton code de vérification :</p>
            <h1 style="text-align: center; letter-spacing: 5px; color: #00d9ff; font-size: 32px;">{code}</h1>
            <p style="font-size: 12px; color: #6a6a85;">Ce code expirera dans 10 minutes. Si tu n'es pas à l'origine de cette demande, ignore cet email.</p>
        </div>
    </body>
    </html>
    """

    payload = {
        "sender": {"name": "Sukima Checks", "email": FROM_EMAIL},
        "to": [{"email": to_email}],
        "subject": "Ton code de vérification Sukima",
        "htmlContent": html_content
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        
        if response.status_code in [200, 201, 202]:
            log(f"Email envoyé à {to_email} via Brevo API")
            return True
        else:
            log(f"Erreur Brevo ({response.status_code}): {response.text}")
            return False
            
    except Exception as e:
        log(f"Exception Brevo: {str(e)}")
        return False
