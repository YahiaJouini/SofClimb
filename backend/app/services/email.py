import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings

class EmailService:
    @staticmethod
    def send_otp_email(to_email: str, code: str) -> None:
        """
        Send the 6-digit OTP to the requested email.
        Note: The implementation assumes the use of standard SMTP (e.g. Gmail port 587) 
        driven by EMAIL_USER and EMAIL_PASS configuration.
        """
        sender_email = settings.EMAIL_USER
        password = settings.EMAIL_PASS
        
        # Simple safeguard: If not configured, just log (prevents crashes in dev without valid email config)
        if not sender_email or not password:
            print(f"WARNING: Email omitted. OTP for {to_email} is {code}")
            return
            
        message = MIMEMultipart("alternative")
        message["Subject"] = "Your Verification Code - Sofclimb"
        message["From"] = sender_email
        message["To"] = to_email

        html = f"""
        <html>
          <body>
            <p>Your one-time verification code for Sofclimb is:</p>
            <h2>{code}</h2>
            <p>This code is valid for {settings.OTP_EXPIRY_MINUTES} minutes. If you did not request this code, please ignore this email.</p>
          </body>
        </html>
        """
        
        message.attach(MIMEText(html, "html"))

        # Typically Gmail SMTP: smtp.gmail.com:587
        # Allow fallback or expand configurable hosts string if strictly necessary, assuming defaults for now.
        host = "smtp.gmail.com"
        port = 587
        
        try:
            with smtplib.SMTP(host, port) as server:
                server.starttls()
                server.login(sender_email, password)
                server.sendmail(sender_email, to_email, message.as_string())
        except Exception as e:
            print(f"Failed to send email to {to_email}: {e}")
