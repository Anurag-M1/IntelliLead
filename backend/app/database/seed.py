from datetime import datetime, timedelta
import logging
from app.database.session import SessionLocal, engine
from app.database.base_class import Base
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.ticket import Ticket
from app.models.appointment import Appointment
from app.models.log import AuditLog
from app.auth.security import get_password_hash

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def seed_db():
    logger.info("Initializing DB seeding...")
    
    # Create tables if they do not exist
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Clear existing tables to ensure clean seeding
        db.query(AuditLog).delete()
        db.query(Message).delete()
        db.query(Conversation).delete()
        db.query(Ticket).delete()
        db.query(Appointment).delete()
        db.query(User).delete()
        db.commit()
        
        logger.info("Cleared existing database records.")

        # 1. Seed Users
        # Password for all mock users is "Password123!" for convenience
        default_pwd = get_password_hash("Password123!")
        
        users_list = [
            User(id="u1", name="Sarah Johnson", email="sarah.johnson@gov.za", phone="+27 82 345 6789", role="admin", department="IT Administration", status="active", joined_at=datetime.utcnow()-timedelta(days=100), hashed_password=default_pwd),
            User(id="u2", name="Michael Chen", email="michael.chen@logistics.co", phone="+27 71 234 5678", role="agent", department="Customer Support", status="active", joined_at=datetime.utcnow()-timedelta(days=90), hashed_password=default_pwd),
            User(id="u3", name="Priya Naidoo", email="priya.naidoo@transport.org", phone="+27 63 456 7890", role="manager", department="Operations", status="active", joined_at=datetime.utcnow()-timedelta(days=80), hashed_password=default_pwd),
            User(id="u4", name="James Williams", email="james.w@department.gov", phone="+27 84 567 8901", role="customer", department="Public Services", status="active", joined_at=datetime.utcnow()-timedelta(days=70), hashed_password=default_pwd),
            User(id="u5", name="Fatima Al-Rashid", email="fatima@shipping.co", phone="+27 72 678 9012", role="customer", department="Logistics", status="active", joined_at=datetime.utcnow()-timedelta(days=60), hashed_password=default_pwd),
            User(id="u6", name="David Okonkwo", email="david.o@metro.gov", phone="+27 61 789 0123", role="agent", department="Transport Services", status="active", joined_at=datetime.utcnow()-timedelta(days=50), hashed_password=default_pwd),
            User(id="u7", name="Lisa van der Berg", email="lisa.vdb@corp.co.za", phone="+27 83 890 1234", role="manager", department="HR", status="active", joined_at=datetime.utcnow()-timedelta(days=40), hashed_password=default_pwd),
            User(id="u8", name="Ahmed Hassan", email="ahmed.h@freight.co", phone="+27 74 901 2345", role="customer", department="Fleet Management", status="inactive", joined_at=datetime.utcnow()-timedelta(days=30), hashed_password=default_pwd),
            User(id="u9", name="Rebecca Molefe", email="rebecca.m@services.gov", phone="+27 65 012 3456", role="agent", department="Citizen Services", status="active", joined_at=datetime.utcnow()-timedelta(days=20), hashed_password=default_pwd),
            User(id="u10", name="Thomas Kruger", email="thomas.k@logistics.co", phone="+27 82 123 4567", role="customer", department="Warehousing", status="active", joined_at=datetime.utcnow()-timedelta(days=10), hashed_password=default_pwd),
        ]
        
        # 1.1 Add Super Admin Seed User
        super_admin = User(
            id="u_admin",
            name="Super Admin",
            email="admin@company.com",
            phone="+1111111111",
            role="super_admin",
            department="Executive Office",
            status="active",
            hashed_password=get_password_hash("SuperSecureAdminPassword123!")
        )
        
        db.add_all(users_list)
        db.add(super_admin)
        db.commit()
        logger.info("Successfully seeded users.")

        # 2. Seed Conversations
        c1 = Conversation(id="c1", customer_id="u4", agent_id="u2", status="open", channel="whatsapp", last_message="Please schedule an appointment for tomorrow morning if possible.", last_message_at=datetime.utcnow()-timedelta(hours=1))
        c2 = Conversation(id="c2", customer_id="u5", status="pending", channel="whatsapp", last_message="Yes, please enable notifications. Also, can I change the delivery address?", last_message_at=datetime.utcnow()-timedelta(hours=2))
        c3 = Conversation(id="c3", customer_id="u10", agent_id="u9", status="escalated", channel="whatsapp", last_message="Conversation escalated to billing department.", last_message_at=datetime.utcnow()-timedelta(hours=3))
        c4 = Conversation(id="c4", customer_id="u8", status="resolved", channel="email", last_message="Thank you, the issue has been resolved.", last_message_at=datetime.utcnow()-timedelta(days=1))
        c5 = Conversation(id="c5", customer_id="u4", agent_id="u6", status="open", channel="whatsapp", last_message="What documents do I need for the application?", last_message_at=datetime.utcnow()-timedelta(days=2))
        
        db.add_all([c1, c2, c3, c4, c5])
        db.commit()
        logger.info("Successfully seeded conversations.")

        # 3. Seed Messages
        messages = [
            # Chat 1 messages
            Message(id="m1", conversation_id="c1", sender_id="u4", sender_name="James Williams", content="Good morning, I need help with my permit renewal application. The reference number is PR-2025-0847.", type="text", timestamp=datetime.utcnow()-timedelta(minutes=45), is_bot=False, is_customer=True, status="read"),
            Message(id="m2", conversation_id="c1", sender_name="AI Assistant", content="Good morning, James! I'd be happy to help you with your permit renewal. Let me look up reference PR-2025-0847 for you.", type="text", timestamp=datetime.utcnow()-timedelta(minutes=44), is_bot=True, is_customer=False, status="read"),
            Message(id="m3", conversation_id="c1", sender_name="AI Assistant", content="I found your application. Your permit renewal for Commercial Vehicle License (Class C) is currently under review. The expected processing time is 5-7 business days. Your application was received on January 15, 2025.", type="text", timestamp=datetime.utcnow()-timedelta(minutes=43), is_bot=True, is_customer=False, status="read"),
            Message(id="m4", conversation_id="c1", sender_id="u4", sender_name="James Williams", content="That's great, but I need it urgently. Is there a way to expedite the process?", type="text", timestamp=datetime.utcnow()-timedelta(minutes=40), is_bot=False, is_customer=True, status="read"),
            Message(id="m5", conversation_id="c1", sender_name="AI Assistant", content="I understand the urgency. There are two options available:\n\n1. **Express Processing** - Additional fee of R250, reduces processing to 2 business days\n2. **In-Person Visit** - You can visit the Transport Office at 120 Main Street between 8:00-16:00\n\nWould you like me to schedule an appointment or initiate express processing?", type="text", timestamp=datetime.utcnow()-timedelta(minutes=39), is_bot=True, is_customer=False, status="read"),
            Message(id="m6", conversation_id="c1", sender_id="u4", sender_name="James Williams", content="Please schedule an appointment for tomorrow morning if possible.", type="text", timestamp=datetime.utcnow()-timedelta(minutes=30), is_bot=False, is_customer=True, status="read"),

            # Chat 2 messages
            Message(id="m10", conversation_id="c2", sender_id="u5", sender_name="Fatima Al-Rashid", content="Hi, I'm having trouble tracking my shipment. Container ID: SHP-29471-ZA", type="text", timestamp=datetime.utcnow()-timedelta(minutes=120), is_bot=False, is_customer=True, status="read"),
            Message(id="m11", conversation_id="c2", sender_name="AI Assistant", content="Hello Fatima! Let me check the status of shipment SHP-29471-ZA for you right away.", type="text", timestamp=datetime.utcnow()-timedelta(minutes=119), is_bot=True, is_customer=False, status="read"),
            Message(id="m12", conversation_id="c2", sender_name="AI Assistant", content="📦 **Shipment Status: In Transit**\n\n- Container: SHP-29471-ZA\n- Origin: Cape Town Port\n- Destination: Johannesburg Warehouse\n- ETA: January 22, 2025\n- Current Location: Bloemfontein Depot\n\nThe shipment is on schedule. Would you like to set up delivery notifications?", type="text", timestamp=datetime.utcnow()-timedelta(minutes=118), is_bot=True, is_customer=False, status="read"),
            Message(id="m13", conversation_id="c2", sender_id="u5", sender_name="Fatima Al-Rashid", content="Yes, please enable notifications. Also, can I change the delivery address?", type="text", timestamp=datetime.utcnow()-timedelta(minutes=110), is_bot=False, is_customer=True, status="delivered"),

            # Chat 3 messages
            Message(id="m20", conversation_id="c3", sender_id="u10", sender_name="Thomas Kruger", content="I need to dispute an invoice. Invoice #INV-2025-1893 has incorrect charges.", type="text", timestamp=datetime.utcnow()-timedelta(hours=4), is_bot=False, is_customer=True, status="read"),
            Message(id="m21", conversation_id="c3", sender_name="AI Assistant", content="I understand you'd like to dispute Invoice #INV-2025-1893. Let me pull up the details.", type="text", timestamp=datetime.utcnow()-timedelta(hours=4, minutes=59), is_bot=True, is_customer=False, status="read"),
            Message(id="m22", conversation_id="c3", sender_name="AI Assistant", content="I've found the invoice. The total amount is R45,230.00 for warehousing services in December 2024. Could you please specify which charges you believe are incorrect?", type="text", timestamp=datetime.utcnow()-timedelta(hours=4, minutes=58), is_bot=True, is_customer=False, status="read"),
            Message(id="m23", conversation_id="c3", sender_id="u10", sender_name="Thomas Kruger", content="The storage fee is listed as R15,000 but our contract rate is R12,000 per month. Also, there's a handling charge of R3,500 that I wasn't informed about.", type="text", timestamp=datetime.utcnow()-timedelta(hours=4, minutes=50), is_bot=False, is_customer=True, status="read"),
            Message(id="m24", conversation_id="c3", sender_name="AI Assistant", content="Thank you for providing those details. I'm escalating this to our billing department for review. A support agent will be assigned to handle your dispute. You should receive a response within 24 hours.", type="text", timestamp=datetime.utcnow()-timedelta(hours=4, minutes=49), is_bot=True, is_customer=False, status="read"),
            Message(id="m25", conversation_id="c3", sender_name="System", content="Conversation escalated to billing department. Agent Rebecca Molefe assigned.", type="system", timestamp=datetime.utcnow()-timedelta(hours=4, minutes=48), is_bot=False, is_customer=False, status="read"),
        ]
        
        db.add_all(messages)
        db.commit()
        logger.info("Successfully seeded messages.")

        # 4. Seed Tickets
        tickets = [
            Ticket(id="TKT-001", title="Permit Renewal Delay", description="Commercial vehicle permit renewal has been pending for over 10 days without update.", customer_id="u4", assignee_id="u2", status="open", priority="high", category="Permits", created_at=datetime.utcnow()-timedelta(days=2), updated_at=datetime.utcnow()-timedelta(hours=1), tags=["permit", "urgent"]),
            Ticket(id="TKT-002", title="Invoice Dispute - Incorrect Charges", description="Storage fee overcharge on Invoice #INV-2025-1893. Contract rate is R12,000 but billed R15,000.", customer_id="u10", assignee_id="u9", status="escalated", priority="critical", category="Billing", created_at=datetime.utcnow()-timedelta(days=1), updated_at=datetime.utcnow()-timedelta(hours=3), tags=["billing", "dispute"]),
            Ticket(id="TKT-003", title="Shipment Delivery Address Change", description="Need to update delivery address for container SHP-29471-ZA before arrival.", customer_id="u5", assignee_id="u6", status="pending", priority="medium", category="Logistics", created_at=datetime.utcnow()-timedelta(hours=2), updated_at=datetime.utcnow()-timedelta(hours=2), tags=["shipment", "address-change"]),
            Ticket(id="TKT-004", title="Fleet Inspection Report Missing", description="Quarterly fleet inspection report for Q4 2024 not yet available in the system.", customer_id="u8", assignee_id="u6", status="resolved", priority="low", category="Fleet", created_at=datetime.utcnow()-timedelta(days=5), updated_at=datetime.utcnow()-timedelta(days=3), tags=["fleet", "inspection"]),
        ]
        
        db.add_all(tickets)
        db.commit()
        logger.info("Successfully seeded tickets.")

        # 5. Seed Appointments
        appointments = [
            Appointment(id="APT-001", title="Permit Renewal Consultation", customer_id="u4", officer_id="u6", date=(datetime.utcnow()+timedelta(days=1)).strftime("%Y-%m-%d"), time="09:00", duration=30, status="approved", type="In-Person", location="Transport Office - Room 204", notes="Bring original ID and vehicle registration documents"),
            Appointment(id="APT-002", title="Contract Review Meeting", customer_id="u10", officer_id="u3", date=(datetime.utcnow()+timedelta(days=1)).strftime("%Y-%m-%d"), time="10:30", duration=60, status="scheduled", type="Virtual", location="Microsoft Teams", notes="Review Q1 2025 service agreement"),
            Appointment(id="APT-003", title="Fleet Inspection", customer_id="u8", officer_id="u6", date=(datetime.utcnow()+timedelta(days=2)).strftime("%Y-%m-%d"), time="08:00", duration=120, status="scheduled", type="On-Site", location="Sandton Sandton Depot", notes="Annual safety check"),
            Appointment(id="APT-004", title="Billing Dispute Resolution", customer_id="u10", officer_id="u9", date=(datetime.utcnow()+timedelta(days=2)).strftime("%Y-%m-%d"), time="14:00", duration=45, status="approved", type="Virtual", location="Zoom Meeting", notes="Discuss invoice INV-2025-1893")
        ]
        
        db.add_all(appointments)
        db.commit()
        logger.info("Successfully seeded appointments.")

        # 6. Seed Audit Logs
        audit_logs = [
            AuditLog(user="Sarah Johnson", action="Updated AI Configuration", resource="AI Settings", details="Changed AI provider from OpenAI to Anthropic Claude", timestamp=datetime.utcnow()-timedelta(hours=2), ip="192.168.1.45", category="ai"),
            AuditLog(user="Michael Chen", action="Escalated Conversation", resource="Conversation #c3", details="Escalated invoice dispute to billing department", timestamp=datetime.utcnow()-timedelta(hours=3), ip="192.168.1.22", category="user"),
            AuditLog(user="System", action="Document Indexed", resource="Employee Handbook 2025", details="Successfully indexed 156 chunks from PDF document", timestamp=datetime.utcnow()-timedelta(days=5), ip="127.0.0.1", category="document"),
            AuditLog(user="Lisa van der Berg", action="Uploaded Document", resource="Employee Handbook 2025", details="Uploaded new version 3.1 of employee handbook", timestamp=datetime.utcnow()-timedelta(days=5, hours=1), ip="192.168.1.67", category="document"),
        ]
        
        db.add_all(audit_logs)
        db.commit()
        logger.info("Successfully seeded audit logs.")

        # 7. Seed System Prompts
        from app.services.prompt import PromptService
        PromptService.get_all_prompts(db)
        logger.info("Successfully seeded default prompts.")

        logger.info("DB Seeding completed successfully!")
        
    except Exception as e:
        logger.error(f"Failed to seed database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()

