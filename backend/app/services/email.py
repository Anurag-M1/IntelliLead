import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging
from app.config.settings import settings

logger = logging.getLogger(__name__)

class EmailService:
    @staticmethod
    def send_email(to_email: str, subject: str, body: str, html_body: str = None) -> bool:
        """
        Send an email via SMTP server, or log it if credentials are not configured.
        """
        is_mock = (
            not settings.SMTP_HOST
            or "mock" in settings.SMTP_HOST.lower()
            or not settings.SMTP_USER
            or "mock" in settings.SMTP_USER.lower()
        )

        if is_mock:
            logger.info(
                f"\n--- [Mock SMTP Email Alert] ---\n"
                f"To: {to_email}\n"
                f"Subject: {subject}\n"
                f"Body:\n{body}\n"
                f"-------------------------------"
            )
            return True

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f'"{settings.SMTP_FROM_NAME}" <{settings.SMTP_FROM_EMAIL}>'
            msg["To"] = to_email

            msg.attach(MIMEText(body, "plain"))
            if html_body:
                msg.attach(MIMEText(html_body, "html"))

            # Standard SMTP client connection
            host = settings.SMTP_HOST
            port = settings.SMTP_PORT or 587
            
            with smtplib.SMTP(host, port) as server:
                if port == 587:
                    server.starttls()
                if settings.SMTP_USER and settings.SMTP_PASSWORD:
                    server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.sendmail(settings.SMTP_FROM_EMAIL, to_email, msg.as_string())

            logger.info(f"Email sent successfully to {to_email}")
            return True
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            return False

    @classmethod
    def send_ticket_notification(cls, ticket_id: str, title: str, customer_name: str, assignee_email: str = None) -> bool:
        """
        Send email notification regarding ticket creation or assignment.
        """
        subject = f"New Ticket Alert: {ticket_id} - {title}"
        body = (
            f"Hello Support Team,\n\n"
            f"A new ticket has been generated in the system:\n\n"
            f"- Ticket ID: {ticket_id}\n"
            f"- Title: {title}\n"
            f"- Customer Name: {customer_name}\n"
            f"- Current Status: Open\n\n"
            f"Please log into the dashboard to review and manage this ticket."
        )
        recipient = assignee_email or settings.SMTP_FROM_EMAIL
        return cls.send_email(recipient, subject, body)

    @classmethod
    def send_appointment_notification(
        cls, appointment_id: str, title: str, date: str, time: str, customer_name: str
    ) -> bool:
        """
        Send email notification regarding a new appointment request.
        """
        subject = f"Appointment Scheduled: {appointment_id}"
        body = (
            f"Hello Team,\n\n"
            f"An appointment request has been scheduled:\n\n"
            f"- Appointment ID: {appointment_id}\n"
            f"- Booking Title: {title}\n"
            f"- Customer Name: {customer_name}\n"
            f"- Requested Date: {date}\n"
            f"- Requested Time: {time}\n\n"
            f"Please check the administrative dashboard to review the schedule details."
        )
        return cls.send_email(settings.SMTP_FROM_EMAIL, subject, body)
