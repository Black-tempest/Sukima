import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from utils import log

MAIL_EMAIL = os.environ.get("MAIL_EMAIL", "").strip()
MAIL_PASSWORD = os.environ.get("MAIL_PASSWORD", "").strip()

def send_verification_code(to_email, code):
    if not MAIL_EMAIL or not MAIL_PASSWORD:
        log("ERREUR: MAIL_EMAIL ou MAIL_PASSWORD non configuré dans Render")
        return False
        
    try:
        msg = MIMEMultipart()
        msg['From'] = "Sukima <" + MAIL_EMAIL + ">"
        msg['To'] = to_email
        msg['Subject'] = "Ton code de vérification Sukima"

        body = f"""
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
        msg.attach(MIMEText(body, 'html'))

        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(MAIL_EMAIL, MAIL_PASSWORD)
        server.send_message(msg)
        server.quit()
        
        log(f"Email envoyé à {to_email}")
        return True
    except Exception as e:
        log(f"Erreur d'envoi d'email: {str(e)}")
        return False
