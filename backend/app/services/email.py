import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.core.config import settings


class EmailService:
    @staticmethod
    def send_otp_email(to_email: str, code: str) -> None:
        """
        Send a 6-digit OTP email.
        """

        sender_email = settings.EMAIL_USER
        password = settings.EMAIL_PASS

        # Development fallback
        if not sender_email or not password:
            print(f"WARNING: Email omitted. OTP for {to_email} is {code}")
            return

        message = MIMEMultipart("alternative")
        message["Subject"] = "Your Verification Code - Sofclimb"
        message["From"] = sender_email
        message["To"] = to_email

        html = f"""
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:20px;font-family:Arial,sans-serif;background:#f4f4f4;">
            <div style="
                max-width:480px;
                margin:0 auto;
                background:#ffffff;
                border:1px solid #dddddd;
                border-radius:8px;
                padding:32px;
            ">
                <div style="text-align:center;margin-bottom:24px;">
                    <h1 style="margin:0;font-size:22px;color:#FF7900;font-weight:bold;">
                        Sofclimb
                    </h1>
                    <p style="margin:4px 0 0;font-size:12px;color:#999999;">
                        Sofrecom Tunisia &middot; Orange Group
                    </p>
                </div>

                <h2 style="margin-top:0;color:#333333;font-size:18px;">
                    Your Login Verification Code
                </h2>

                <p style="color:#555555;">
                    Use the code below to sign in to your Sofclimb account:
                </p>

                <div style="
                    font-size:32px;
                    font-weight:bold;
                    text-align:center;
                    padding:16px;
                    background:#FFF4EC;
                    border:1px solid #FF7900;
                    border-radius:8px;
                    letter-spacing:8px;
                    margin:20px 0;
                    color:#333333;
                ">
                    {code}
                </div>

                <p style="color:#555555;">
                    This code expires in {settings.OTP_EXPIRY_MINUTES} minutes. Do not share it with anyone.
                </p>

                <hr style="border:none;border-top:1px solid #eeeeee;margin:24px 0;" />

                <p style="color:#999999;font-size:11px;margin:0;text-align:center;">
                    If you did not request this code, you can safely ignore this email.<br/>
                    &copy; Sofclimb &mdash; Internal Talent Mobility Platform
                </p>
            </div>
        </body>
        </html>
        """

        message.attach(MIMEText(html, "html"))

        host = getattr(settings, "SMTP_HOST", "smtp.gmail.com")
        port = getattr(settings, "SMTP_PORT", 587)

        try:
            with smtplib.SMTP(host, port) as server:
                server.starttls()
                server.login(sender_email, password)
                server.send_message(message)

            print(f"OTP email sent successfully to {to_email}")

        except Exception as e:
            print(f"Failed to send email to {to_email}: {e}")
