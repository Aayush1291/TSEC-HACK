import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
import os
from rest_framework import status
import logging
from datetime import datetime
from dotenv import load_dotenv
from ...db_connection import db 
from django.conf import settings
load_dotenv()


def send_email(subject, html_content, recipient_email):
    try:
        message = MIMEMultipart("alternative")
        message["From"] = os.getenv("EMAIL_HOST_USER", "")
        message["To"] = recipient_email
        message["Subject"] = subject
        message.attach(MIMEText(html_content, "html"))

        with smtplib.SMTP(os.getenv("EMAIL_HOST", ""), int(os.getenv("EMAIL_PORT", 587))) as server:
            server.starttls()
            server.login(os.getenv("EMAIL_HOST_USER", ""), os.getenv("EMAIL_HOST_PASSWORD", ""))
            server.send_message(message)

        return {"status": status.HTTP_200_OK, "message": "Email sent successfully"}

    except Exception as e:
        print(f"Error sending email to {recipient_email}: {str(e)}")
        return {
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "message": f"Failed to send email: {str(e)}"
        }

def build_skill_swap_email_content(data):
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>New Skill Swap Request</title>
        <style>
            body {{
                margin: 0;
                padding: 0;
                background-color: #f0f2f5;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }}
            .email-wrapper {{
                max-width: 700px;
                margin: 40px auto;
                background-color: #ffffff;
                border-radius: 12px;
                box-shadow: 0 6px 20px rgba(0,0,0,0.1);
                overflow: hidden;
            }}
            .header {{
                background: linear-gradient(to right, #007BFF, #0056d2);
                color: #ffffff;
                padding: 20px 30px;
                text-align: center;
            }}
            .header h1 {{
                margin: 0;
                font-size: 26px;
            }}
            .header p {{
                margin: 5px 0 0;
                font-size: 14px;
                opacity: 0.9;
            }}
            .content {{
                padding: 30px;
                color: #333;
            }}
            .info-section p {{
                margin: 12px 0;
                font-size: 15px;
                line-height: 1.6;
            }}
            .badge {{
                display: inline-block;
                background-color: #007BFF;
                color: #ffffff;
                padding: 6px 14px;
                border-radius: 20px;
                font-size: 13px;
                font-weight: 500;
            }}
            .status-badge {{
                background-color: #28a745;
            }}
            .message-box {{
                margin-top: 15px;
                padding: 16px;
                background-color: #f8f9fa;
                border-left: 4px solid #007BFF;
                border-radius: 6px;
                font-style: italic;
                font-size: 14px;
            }}
            .cta-button {{
                display: inline-block;
                margin-top: 30px;
                padding: 12px 24px;
                background-color: #007BFF;
                color: #ffffff;
                text-decoration: none;
                border-radius: 30px;
                font-weight: bold;
                transition: background-color 0.3s ease;
            }}
            .cta-button:hover {{
                background-color: #0056d2;
            }}
            .footer {{
                text-align: center;
                padding: 20px;
                font-size: 13px;
                color: #777;
                background-color: #f4f4f4;
            }}
        </style>
    </head>
    <body>
        <div class="email-wrapper">
            <div class="header">
                <h1>🔄 Skill Swap Request</h1>
                <p>You’ve received a new swap request</p>
            </div>
            <div class="content">
                <div class="info-section">
                    <p><strong>👤 Requested By:</strong> {data['requested_by']}</p>
                    <p><strong>📬 Requested To:</strong> {data['requested_to']}</p>
                    <p><strong>🎁 Skill Offered:</strong> <span class="badge">{data['skills_offered']}</span></p>
                    <p><strong>🎯 Skill Wanted:</strong> <span class="badge">{data['skills_wanted']}</span></p>
                    <p><strong>📄 Status:</strong> <span class="badge status-badge">{data['status'].capitalize()}</span></p>
                    <p><strong>💬 Message:</strong></p>
                    <div class="message-box">
                        {data['message']}
                    </div>
                    <a href="https://your-skill-platform.com/dashboard" class="cta-button">🔗 View Request</a>
                </div>
            </div>
            <div class="footer">
                This is an automated email from <strong>Skill Swap Platform</strong>.<br>
                Please log in to take action on your request.
            </div>
        </div>
    </body>
    </html>
    """

def send_new_skill_swap_request_email(request_data):
    try:
        subject = "🔄 You Have a New Skill Swap Request!"
        html_content = build_skill_swap_email_content(request_data)
        return send_email(subject, html_content, request_data["requested_to"])
    except Exception as e:
        return {
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "message": f"Failed to send request email: {str(e)}"
        }


def generate_birthday_email_html(full_name):
    return f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.8; background-color: #f9f9f9; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); overflow: hidden;">
            <header style="background-color: #000040; color: white; padding: 20px; text-align: center;">
                <img src="https://res.cloudinary.com/dakdu4jat/image/upload/v1739639044/fyregig_txt_logo_kt7g9r.png" alt="FyreGig Logo" style="width: 200px;">
            </header>
            <div style="padding: 20px;">
                <h2 style="color: #000040;">Happy Birthday {full_name}!</h2>
                <p>We at <strong>Fyre Gig</strong> wish you a day filled with joy, laughter, and wonderful moments.</p>
                <p>May your year ahead be full of success, good health, and happiness.</p>
                <p>Enjoy your special day!</p>
                <p>Best wishes,<br><strong>The Fyre Gig Team</strong></p>
            </div>
            <footer style="background-color: #f0f0f0; text-align: center; padding: 20px; font-size: 14px; color: #999;">
                <p style="margin: 5px 0;">
                    <strong style="color: #333;">Fyre Gig</strong><br>
                    <strong style="color: #333;">Vashi, Mumbai</strong><br>
                    <strong>Contact us: </strong><a href="mailto:tech@fyregig.com" style="color: #000040; text-decoration: none;">tech@fyregig.com</a>
                </p>
                <p style="margin: 5px 0;">
                    <a href="https://fyregig.com/terms-and-conditions" style="color: #999; text-decoration: none;">Terms & Conditions</a> |
                    <a href="https://fyregig.com/privacy-policy" style="color: #999; text-decoration: none;">Privacy Policy</a>
                </p>
            </footer>
        </div>
    </body>
    </html>
    """


def send_emails(subject, html_body, recipient_email):
    try:
        message = MIMEMultipart("alternative")
        message["From"] = settings.EMAIL_HOST_USER
        message["To"] = recipient_email
        message["Subject"] = subject
        message.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(settings.EMAIL_HOST, settings.EMAIL_PORT) as server:
            server.starttls()
            server.login(settings.EMAIL_HOST_USER, settings.EMAIL_HOST_PASSWORD)
            server.send_message(message)

        return True
    except Exception as e:
        print("Email send error:", e)
        return False



logger = logging.getLogger(__name__)    
from rest_framework import status
from datetime import datetime

from datetime import datetime
from rest_framework import status

def send_birthday_emails():
    try:
        today = datetime.now()
        mm_dd = today.strftime("-%m-%d")

        emails_sent = 0

        user = db['users'].find_one({"dob": {"$regex": mm_dd}})
        if not user:
            return {
                "status": status.HTTP_404_NOT_FOUND,
                "message": "No birthdays today.",
                "sent_count": 0,
                "birthday_users_found": 0
            }

        users = db['users'].find({"dob": {"$regex": mm_dd}})

        user_count = 0
        for user in users:
            user_count += 1
            try:
                email = user.get("email")
                first_name = user.get("first_name", "")
                last_name = user.get("last_name", "")
                full_name = (first_name + " " + last_name).strip()
                if not email:
                    logger.warning(f"No email for user: {user}")
                    continue
                html_body = generate_birthday_email_html(full_name)
                subject = "Happy Birthday from Fyre Gig!"
                sent = send_emails(subject, html_body, email)
                logger.debug(f"send_emails returned {sent} for email: {email}")
                if sent:
                    emails_sent += 1
                else:
                    logger.error(f"Failed to send email to {email}")
            except Exception as e:
                logger.error(f"Exception sending email to {user.get('email')}: {str(e)}")

        logger.info(f"Total birthday users found: {user_count}")

        return {
            "status": status.HTTP_200_OK,
            "message": f"Sent {emails_sent} birthday email(s) out of {user_count} birthday user(s).",
            "sent_count": emails_sent,
            "birthday_users_found": user_count
        }

    except Exception as e:
        logger.error(f"Unexpected error in send_birthday_emails: {str(e)}")
        return {
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "message": "Internal server error while sending birthday emails.",
            "error": str(e)
        }

