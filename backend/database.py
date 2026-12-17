import sqlite3
import json
import uuid
import datetime
import requests
from pathlib import Path
from typing import Dict, Any, List, Optional
from config import (
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_STORAGE_BUCKET,
    DB_FILE,
    UPLOADS_DIR,
    FRONTEND_URL,
)
from qr_service import generate_qr_code

class DatabaseManager:
    def __init__(self):
        self.db_path = str(DB_FILE)
        self.supabase_available = False
        self.supabase_error: Optional[str] = None
        self._check_supabase()
        self._init_sqlite()
        self._seed_initial_data()

    def _check_supabase(self):
        if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
            self.supabase_available = False
            self.supabase_error = "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
            return
        try:
            res = requests.get(
                f"{SUPABASE_URL}/rest/v1/",
                headers={
                    "apikey": SUPABASE_SERVICE_ROLE_KEY,
                    "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}"
                },
                timeout=3.0
            )
            self.supabase_available = (res.status_code == 200)
            if not self.supabase_available:
                self.supabase_error = f"HTTP {res.status_code} from Supabase REST endpoint"
            else:
                self.supabase_error = None
        except Exception as exc:
            self.supabase_available = False
            self.supabase_error = str(exc)

    def upload_image_to_storage(self, filename: str, contents: bytes, content_type: str = "image/jpeg") -> str:
        """
        Uploads image to Supabase Storage bucket when reachable; always preserves local copy in /uploads.
        """
        local_path = UPLOADS_DIR / filename
        with open(local_path, "wb") as f:
            f.write(contents)

        if self.supabase_available and SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY:
            try:
                upload_url = f"{SUPABASE_URL}/storage/v1/object/{SUPABASE_STORAGE_BUCKET}/{filename}"
                res = requests.post(
                    upload_url,
                    headers={
                        "apikey": SUPABASE_SERVICE_ROLE_KEY,
                        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
                        "Content-Type": content_type,
                        "x-upsert": "true",
                    },
                    data=contents,
                    timeout=10.0,
                )
                if res.status_code in (200, 201):
                    return f"{SUPABASE_URL}/storage/v1/object/public/{SUPABASE_STORAGE_BUCKET}/{filename}"
            except Exception:
                pass

        return f"/uploads/{filename}"

    def get_connection(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_sqlite(self):
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Profiles
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS profiles (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                full_name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                phone TEXT,
                address TEXT,
                avatar_url TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            );
            """)

            # Recycler Partners
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS recycler_partners (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                contact_person TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                address TEXT NOT NULL,
                city TEXT NOT NULL,
                state TEXT,
                license_number TEXT NOT NULL,
                capabilities TEXT NOT NULL,
                rating REAL DEFAULT 4.8,
                is_active INTEGER DEFAULT 1,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            );
            """)

            # Devices
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS devices (
                id TEXT PRIMARY KEY,
                device_code TEXT UNIQUE NOT NULL,
                user_id TEXT NOT NULL,
                image_url TEXT,
                device_category TEXT NOT NULL,
                device_type TEXT NOT NULL,
                brand_model TEXT,
                physical_condition TEXT NOT NULL,
                reuse_recommendation TEXT,
                repair_recommendation TEXT,
                recycling_recommendation TEXT,
                confidence_score REAL DEFAULT 90.0,
                current_status TEXT NOT NULL DEFAULT 'Registered',
                qr_code_url TEXT,
                estimated_co2_saved_kg REAL DEFAULT 12.5,
                estimated_material_value REAL DEFAULT 25.0,
                notes TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (user_id) REFERENCES profiles(id)
            );
            """)

            # Pickup Requests
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS pickup_requests (
                id TEXT PRIMARY KEY,
                request_code TEXT UNIQUE NOT NULL,
                user_id TEXT NOT NULL,
                device_id TEXT NOT NULL,
                pickup_address TEXT NOT NULL,
                contact_phone TEXT NOT NULL,
                preferred_date TEXT NOT NULL,
                preferred_time_slot TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Requested',
                assigned_recycler_id TEXT,
                special_instructions TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (user_id) REFERENCES profiles(id),
                FOREIGN KEY (device_id) REFERENCES devices(id),
                FOREIGN KEY (assigned_recycler_id) REFERENCES recycler_partners(id)
            );
            """)

            # Tracking Events
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS tracking_events (
                id TEXT PRIMARY KEY,
                device_id TEXT NOT NULL,
                status TEXT NOT NULL,
                location TEXT NOT NULL,
                notes TEXT,
                actor_id TEXT,
                event_time TEXT DEFAULT (datetime('now')),
                created_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (device_id) REFERENCES devices(id)
            );
            """)

            # Recycler Assignments
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS recycler_assignments (
                id TEXT PRIMARY KEY,
                pickup_id TEXT NOT NULL,
                recycler_id TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Assigned',
                assigned_at TEXT DEFAULT (datetime('now')),
                completed_at TEXT,
                notes TEXT,
                FOREIGN KEY (pickup_id) REFERENCES pickup_requests(id),
                FOREIGN KEY (recycler_id) REFERENCES recycler_partners(id)
            );
            """)

            # Recycling Certificates
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS recycling_certificates (
                id TEXT PRIMARY KEY,
                certificate_code TEXT UNIQUE NOT NULL,
                device_id TEXT NOT NULL,
                user_id TEXT NOT NULL,
                recycler_id TEXT,
                co2_reduction_kg REAL NOT NULL DEFAULT 15.0,
                metals_recovered_g REAL NOT NULL DEFAULT 450.0,
                issued_date TEXT DEFAULT (datetime('now')),
                verification_hash TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (device_id) REFERENCES devices(id),
                FOREIGN KEY (user_id) REFERENCES profiles(id)
            );
            """)
            conn.commit()

    def _seed_initial_data(self):
        import bcrypt

        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Check if admin already exists
            cursor.execute("SELECT id FROM profiles WHERE role = 'admin'")
            admin = cursor.fetchone()

            admin_id = str(uuid.uuid4())
            user_id = str(uuid.uuid4())

            if not admin:
                cursor.execute("""
                INSERT INTO profiles (id, email, password_hash, full_name, role, phone, address)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (
                    admin_id,
                    "admin@ecoloop.ai",
                    bcrypt.hashpw(b"Admin@1234", bcrypt.gensalt()).decode("utf-8"),
                    "EcoLoop Administrator",
                    "admin",
                    "+1 (555) 019-2831",
                    "EcoLoop Central Operations, 100 Circular Way, Green City"
                ))

                cursor.execute("""
                INSERT INTO profiles (id, email, password_hash, full_name, role, phone, address)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (
                    user_id,
                    "user@ecoloop.ai",
                    bcrypt.hashpw(b"User@1234", bcrypt.gensalt()).decode("utf-8"),
                    "Alex Rivera",
                    "user",
                    "+1 (555) 482-1920",
                    "742 Evergreen Terrace, Springfield, OR"
                ))

            # Check if recyclers exist
            cursor.execute("SELECT COUNT(*) as cnt FROM recycler_partners")
            if cursor.fetchone()["cnt"] == 0:
                recyclers = [
                    (
                        "rec-001",
                        "GreenCycle Technologies Ltd",
                        "Sarah Jenkins",
                        "sarah@greencycle.org",
                        "+1-800-473-3629",
                        "142 Circular Way, CleanTech Zone",
                        "Austin",
                        "TX",
                        "EPA-TX-2024-9981",
                        json.dumps(["Smartphones", "Laptops", "Tablets", "PCBs"]),
                        4.95,
                        1
                    ),
                    (
                        "rec-002",
                        "EcoMetals Refining & Extraction",
                        "David Kumar",
                        "david.k@ecometals.io",
                        "+1-888-326-6382",
                        "88 Industry Blvd, Green Hub",
                        "San Jose",
                        "CA",
                        "CAL-EPA-WM-5021",
                        json.dumps(["Batteries", "Motherboards", "Gold/Copper Reclamation"]),
                        4.88,
                        1
                    ),
                    (
                        "rec-003",
                        "ReLoop E-Waste Solutions",
                        "Elena Rostova",
                        "elena@reloop-solutions.com",
                        "+1-855-735-6677",
                        "500 Sustainability Parkway",
                        "Chicago",
                        "IL",
                        "IL-RCR-2023-4100",
                        json.dumps(["Monitors", "Appliances", "Telecom Hardware", "Cables"]),
                        4.79,
                        1
                    )
                ]
                cursor.executemany("""
                INSERT INTO recycler_partners (
                    id, name, contact_person, email, phone, address, city, state, license_number, capabilities, rating, is_active
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, recyclers)

            # Check if sample devices exist
            cursor.execute("SELECT COUNT(*) as cnt FROM devices")
            if cursor.fetchone()["cnt"] == 0:
                # Find the user id
                cursor.execute("SELECT id FROM profiles WHERE email = 'user@ecoloop.ai'")
                u_row = cursor.fetchone()
                target_user_id = u_row["id"] if u_row else user_id

                sample_device_1_id = str(uuid.uuid4())
                cursor.execute("""
                INSERT INTO devices (
                    id, device_code, user_id, image_url, device_category, device_type, brand_model,
                    physical_condition, reuse_recommendation, repair_recommendation, recycling_recommendation,
                    confidence_score, current_status, qr_code_url, estimated_co2_saved_kg, estimated_material_value, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    sample_device_1_id,
                    "ECL-2026-94812",
                    target_user_id,
                    "/logo.jpg",
                    "Computing & IT Equipment",
                    "Dell Latitude Laptop (14-inch)",
                    "Dell Latitude 7490",
                    "Minor scratches on exterior chassis, screen intact with no cracks. Keyboard functional.",
                    "Device is structurally sound. Suitable for student donation or refurbished workstation use after SSD wipe.",
                    "Battery health degraded to ~65%. Replace 60Wh battery for full portability.",
                    "Lithium polymer battery and motherboard contain high-grade copper, cobalt, and gold recovery potential.",
                    94.5,
                    "At Recycling Centre",
                    generate_qr_code(f"{FRONTEND_URL}/track/ECL-2026-94812"),
                    18.4,
                    42.0,
                    "Original charger included."
                ))

                # Add tracking events for device 1
                cursor.execute("""
                INSERT INTO tracking_events (id, device_id, status, location, notes, event_time)
                VALUES 
                (?, ?, 'Registered', 'User Residence (Springfield, OR)', 'Device logged and AI analyzed via EcoLoop Vision', datetime('now', '-3 days')),
                (?, ?, 'AI Analysed', 'EcoLoop Cloud Intelligence', 'Detailed component breakdown and circular path determined', datetime('now', '-3 days', '+2 hours')),
                (?, ?, 'Pickup Requested', 'Logistics Dispatch Desk', 'Pickup scheduled for door-step collection', datetime('now', '-2 days')),
                (?, ?, 'Collected', 'EcoLoop Courier Route #14', 'Item physically verified and packaged in anti-static container', datetime('now', '-1 day')),
                (?, ?, 'At Recycling Centre', 'GreenCycle Facility #2 (Austin, TX)', 'Received at specialized intake dock for material sorting', datetime('now', '-4 hours'))
                """, (
                    str(uuid.uuid4()), sample_device_1_id,
                    str(uuid.uuid4()), sample_device_1_id,
                    str(uuid.uuid4()), sample_device_1_id,
                    str(uuid.uuid4()), sample_device_1_id,
                    str(uuid.uuid4()), sample_device_1_id
                ))

                # Create sample pickup
                sample_pickup_id = str(uuid.uuid4())
                cursor.execute("""
                INSERT INTO pickup_requests (
                    id, request_code, user_id, device_id, pickup_address, contact_phone,
                    preferred_date, preferred_time_slot, status, assigned_recycler_id, special_instructions
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    sample_pickup_id,
                    "REQ-2026-8812",
                    target_user_id,
                    sample_device_1_id,
                    "742 Evergreen Terrace, Springfield, OR",
                    "+1 (555) 482-1920",
                    "2026-11-26",
                    "10:00 AM - 01:00 PM",
                    "Delivered",
                    "rec-001",
                    "Please call 10 minutes prior to arrival. Gate code is #4029."
                ))

            # Backfill QR codes for any existing devices missing one
            cursor.execute("SELECT id, device_code FROM devices WHERE qr_code_url IS NULL OR qr_code_url = ''")
            for row in cursor.fetchall():
                qr_url = generate_qr_code(f"{FRONTEND_URL}/track/{row['device_code']}")
                cursor.execute("UPDATE devices SET qr_code_url = ? WHERE id = ?", (qr_url, row["id"]))

            conn.commit()

db = DatabaseManager()
