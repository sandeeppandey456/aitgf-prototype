import sqlite3
import uuid
import os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), 'aitgf.db')
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), 'schema.sql')

# Calculation formula helper
def calculate_aits(clarity, authenticity, actionability):
    raw_score = clarity + authenticity + actionability
    aits = round(((raw_score - 3) / 6.0) * 9.0 + 1.0, 1)
    return aits

def init_and_seed_db(target_db_path=None, conn=None):
    if conn is None:
        db_file = target_db_path or DB_PATH
        conn = sqlite3.connect(db_file)

    cursor = conn.cursor()

    # Execute schema
    with open(SCHEMA_PATH, 'r', encoding='utf-8') as f:
        cursor.executescript(f.read())

    # Check if already seeded
    cursor.execute("SELECT COUNT(*) FROM messages")
    row = cursor.fetchone()
    count = row[0] if row else 0

    if count > 0:
        print("Database already contains data. Clearing and re-seeding for clean state...")
        cursor.execute("DELETE FROM flags")
        cursor.execute("DELETE FROM ratings")
        cursor.execute("DELETE FROM messages")

    now = datetime.now()

    sample_messages = [
        {
            "id": "msg-101",
            "title": "Q3 Crop Advisory — Kharif Season",
            "category": "Operational",
            "department": "Field",
            "hop_tier": "Tier A",
            "ai_role": "AI-Assisted",
            "priority": "High",
            "published_days_ago": 6,
            "body": "As per current soil moisture analysis and IMD rainfall forecast data for your district, the recommended sowing window for Kharif paddy is 15–25 July. Seed treatment with Carbendazim 2g/kg is advised. For queries contact your nearest Krishi Mitra field officer. [AI-Assisted Communication]",
            "sample_ratings": [(3, 2, 3, "Helpful,Clear"), (2, 3, 2, "Informative"), (3, 2, 2, "Helpful")] # ~7.2 avg
        },
        {
            "id": "msg-102",
            "title": "Annual Leave Policy Update 2025",
            "category": "HR Update",
            "department": "HR",
            "hop_tier": "Tier B",
            "ai_role": "AI-Assisted",
            "priority": "Medium",
            "published_days_ago": 5,
            "body": "The organizational annual leave policy for 2025 has been updated to streamline carry-forward limits and wellness day requests. Please review the updated leave portal matrix before December 31. Direct any clarification requests to HR operations.",
            "sample_ratings": [(2, 2, 2, "Informative,Expected"), (3, 2, 2, "Neutral"), (2, 2, 3, "Clear")] # ~6.4 avg
        },
        {
            "id": "msg-103",
            "title": "Team Stand-up Reminder — Monday",
            "category": "Team Announcement",
            "department": "Operations",
            "hop_tier": "Tier A",
            "ai_role": "AI-Assisted",
            "priority": "Low",
            "published_days_ago": 5,
            "body": "Friendly automated reminder: The weekly operational alignment stand-up is scheduled for Monday at 9:30 AM via video call. Please prepare your weekly task summary bullets prior to joining.",
            "sample_ratings": [(3, 3, 3, "Helpful,Clear,Human-Like"), (3, 2, 3, "Clear"), (3, 3, 2, "Motivating")] # ~8.1 avg
        },
        {
            "id": "msg-104",
            "title": "Code Red — Server Downtime Alert",
            "category": "Crisis",
            "department": "Editorial",
            "hop_tier": "Tier C",
            "ai_role": "Human-Led",
            "priority": "High",
            "published_days_ago": 4,
            "body": "CRITICAL ALERT: Production CMS servers are currently experiencing severe network degradation. All editorial teams must immediately switch to local offline draft mode. IT infrastructure teams are engaged.",
            "sample_ratings": [(3, 3, 3, "Clear,Human-Like"), (3, 3, 3, "Clear"), (3, 3, 2, "Helpful")] # ~8.8 avg
        },
        {
            "id": "msg-105",
            "title": "Performance Review Cycle Opens",
            "category": "HR Update",
            "department": "HR",
            "hop_tier": "Tier C",
            "ai_role": "Human-Led",
            "priority": "High",
            "published_days_ago": 3,
            "body": "Your annual performance review has been initiated. Please complete your self-assessment form by 30 July. Your manager will schedule a review meeting shortly. Scores will be used for promotion and increment decisions. Login to the HR portal to begin.",
            "sample_ratings": [(2, 1, 1, "Too Robotic,Impersonal"), (1, 2, 1, "Confusing,Impersonal"), (1, 1, 2, "Too Robotic")] # ~4.2 avg -> RED FLAG
        },
        {
            "id": "msg-106",
            "title": "New Nurse Scheduling Protocol",
            "category": "Policy",
            "department": "Clinical",
            "hop_tier": "Tier B",
            "ai_role": "AI-Assisted",
            "priority": "Medium",
            "published_days_ago": 3,
            "body": "Apollo Healthcare clinical operations has updated shift scheduling protocols for nursing staff. Automated roster assignments will be published 7 days in advance with mandatory supervisor sign-off.",
            "sample_ratings": [(2, 2, 2, "Informative"), (2, 2, 1, "Too Long"), (2, 2, 2, "Expected")] # ~5.9 avg
        },
        {
            "id": "msg-107",
            "title": "Editorial Style Guide — AI Content",
            "category": "Policy",
            "department": "Editorial",
            "hop_tier": "Tier B",
            "ai_role": "Human-Led",
            "priority": "Medium",
            "published_days_ago": 2,
            "body": "The Hindu Group editorial guidelines have been expanded to govern generative AI tools in draft generation. Human editorial oversight and source verification remain mandatory for all published articles.",
            "sample_ratings": [(3, 2, 3, "Clear,Human-Like"), (3, 3, 2, "Informative"), (2, 3, 2, "Clear")] # ~7.5 avg
        },
        {
            "id": "msg-108",
            "title": "Employee Wellness Check-In",
            "category": "HR Update",
            "department": "HR",
            "hop_tier": "Tier C",
            "ai_role": "Human-Led",
            "priority": "Low",
            "published_days_ago": 2,
            "body": "This is your monthly wellness check-in reminder. Please rate your current stress level on the portal. Your responses are used to improve organizational wellbeing programs. The survey takes 2 minutes. Results are reviewed by HR leadership.",
            "sample_ratings": [(1, 1, 1, "Too Robotic,Impersonal"), (1, 2, 1, "Confusing"), (2, 1, 1, "Impersonal,Too Robotic")] # ~3.8 avg -> RED FLAG
        },
        {
            "id": "msg-109",
            "title": "Agri Field Visit Schedule — October",
            "category": "Operational",
            "department": "Field",
            "hop_tier": "Tier A",
            "ai_role": "AI-Assisted",
            "priority": "Medium",
            "published_days_ago": 1,
            "body": "ITC e-Choupal field officer itinerary for October crop inspection has been generated. Please review your assigned regional clusters and confirm farm visit logs on the mobile portal.",
            "sample_ratings": [(3, 3, 2, "Helpful,Clear"), (3, 2, 3, "Informative"), (3, 2, 2, "Helpful")] # ~7.9 avg
        },
        {
            "id": "msg-110",
            "title": "Digital Upskilling Programme Launch",
            "category": "Team Announcement",
            "department": "Academic",
            "hop_tier": "Tier B",
            "ai_role": "AI-Assisted",
            "priority": "High",
            "published_days_ago": 0,
            "body": "upGrad academic operations is launching a new self-paced certification in enterprise AI applications. Enrollment is open to all department leads starting next Monday.",
            "sample_ratings": [(3, 2, 2, "Motivating,Informative"), (2, 3, 2, "Helpful"), (2, 2, 3, "Clear")] # ~6.8 avg
        }
    ]

    for m in sample_messages:
        published_time = now - timedelta(days=m["published_days_ago"], hours=2)
        pub_str = published_time.strftime("%Y-%m-%d %H:%M:%S")

        cursor.execute("""
            INSERT INTO messages (message_id, title, body, department, category, hop_tier, ai_role, priority, published_at, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published')
        """, (m["id"], m["title"], m["body"], m["department"], m["category"], m["hop_tier"], m["ai_role"], m["priority"], pub_str))

        message_aits_list = []
        for clarity, authenticity, actionability, reactions in m["sample_ratings"]:
            rating_id = "rat-" + str(uuid.uuid4())[:8]
            aits = calculate_aits(clarity, authenticity, actionability)
            message_aits_list.append(aits)
            rate_time = published_time + timedelta(minutes=30)
            rate_str = rate_time.strftime("%Y-%m-%d %H:%M:%S")

            cursor.execute("""
                INSERT INTO ratings (rating_id, message_id, clarity, authenticity, actionability, aits_score, reactions, rated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (rating_id, m["id"], clarity, authenticity, actionability, aits, reactions, rate_str))

        # Check average AITS for flag check
        avg_aits = round(sum(message_aits_list) / len(message_aits_list), 1)
        if avg_aits < 5.0:
            flag_id = "flag-" + str(uuid.uuid4())[:8]
            flag_time = published_time + timedelta(hours=1)
            cursor.execute("""
                INSERT INTO flags (flag_id, message_id, aits_at_flag, flagged_at, reviewed)
                VALUES (?, ?, ?, ?, 0)
            """, (flag_id, m["id"], avg_aits, flag_time.strftime("%Y-%m-%d %H:%M:%S")))

    conn.commit()
    conn.close()
    print("Database initialization and seeding completed successfully!")

if __name__ == "__main__":
    init_and_seed_db()
