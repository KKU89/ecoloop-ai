import uuid
import json
import datetime
from pathlib import Path
from typing import Optional, List, Dict, Any

from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr, Field

from config import (
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    GEMINI_API_KEY,
    GEMINI_MODEL_ID,
    UPLOADS_DIR,
    STATIC_DIR,
    FRONTEND_URL,
    HOST,
    PORT,
    get_missing_credentials,
)
from database import db
from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_admin,
)
from gemini_service import analyze_ewaste_image
from qr_service import generate_qr_code

app = FastAPI(
    title="EcoLoop AI – E-Waste Intelligence API",
    version="1.0.0",
    description="Backend API powering AI e-waste classification, tracking, and circular economy matching."
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images statically
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

VALID_DEVICE_STATUSES = [
    "Registered",
    "AI Analysed",
    "Pickup Requested",
    "Collected",
    "At Recycling Centre",
    "Under Processing",
    "Recycled",
    "Reused",
]

VALID_PICKUP_STATUSES = [
    "Requested",
    "Scheduled",
    "In Transit",
    "Collected",
    "Delivered",
    "Cancelled",
]


# -----------------------------------------------------------------------------
# PYDANTIC SCHEMAS
# -----------------------------------------------------------------------------

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2)
    phone: Optional[str] = None
    address: Optional[str] = None
    role: Optional[str] = "user"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]


class DeviceCreateRequest(BaseModel):
    device_category: str
    device_type: str
    brand_model: Optional[str] = None
    physical_condition: str
    reuse_recommendation: Optional[str] = None
    repair_recommendation: Optional[str] = None
    recycling_recommendation: Optional[str] = None
    confidence_score: Optional[float] = 90.0
    image_url: Optional[str] = None
    notes: Optional[str] = None
    estimated_co2_saved_kg: Optional[float] = 12.5
    estimated_material_value: Optional[float] = 25.0


class PickupCreateRequest(BaseModel):
    device_id: str
    pickup_address: str = Field(..., min_length=4)
    contact_phone: str = Field(..., min_length=5)
    preferred_date: str
    preferred_time_slot: str
    special_instructions: Optional[str] = None
    assigned_recycler_id: Optional[str] = None


class PickupStatusUpdateRequest(BaseModel):
    status: str
    assigned_recycler_id: Optional[str] = None
    notes: Optional[str] = None


class DeviceStatusUpdateRequest(BaseModel):
    status: str
    location: Optional[str] = "EcoLoop Operations Center"
    notes: Optional[str] = None


class RecyclerCreateRequest(BaseModel):
    name: str
    contact_person: str
    email: EmailStr
    phone: str
    address: str
    city: str
    state: Optional[str] = None
    license_number: str
    capabilities: List[str]
    rating: Optional[float] = 4.8


class QRGenerateRequest(BaseModel):
    device_code: Optional[str] = None
    custom_url: Optional[str] = None
    data: Optional[str] = None


class CertificateCreateRequest(BaseModel):
    device_id: str
    co2_reduction_kg: Optional[float] = 15.0
    metals_recovered_g: Optional[float] = 450.0


# -----------------------------------------------------------------------------
# SYSTEM & HEALTH ENDPOINTS
# -----------------------------------------------------------------------------

@app.get("/api/health")
def health_check():
    missing = get_missing_credentials()
    return {
        "status": "healthy" if not missing else "degraded",
        "service": "EcoLoop AI Platform",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "gemini_model": GEMINI_MODEL_ID,
        "supabase_connected": db.supabase_available,
        "missing_credentials": missing,
    }


@app.get("/api/config/status")
def config_status():
    """
    Shows connection status and credential readiness without leaking secret keys.
    """
    missing = get_missing_credentials()
    return {
        "missing_credentials": missing,
        "supabase": {
            "url": SUPABASE_URL,
            "connected": db.supabase_available,
            "publishable_key_set": bool(SUPABASE_PUBLISHABLE_KEY),
            "error": db.supabase_error,
            "mode": "Supabase Cloud" if db.supabase_available else "Local SQLite Persistence + /uploads Fallback",
        },
        "gemini": {
            "api_key_configured": bool(GEMINI_API_KEY),
            "primary_model": GEMINI_MODEL_ID or "Not Configured",
            "status": "Active & Verified" if GEMINI_API_KEY and GEMINI_MODEL_ID else "Missing Credentials",
        },
    }


# -----------------------------------------------------------------------------
# AUTHENTICATION ENDPOINTS
# -----------------------------------------------------------------------------

@app.post("/api/auth/register", response_model=TokenResponse)
def register(req: RegisterRequest):
    email_norm = req.email.strip().lower()
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM profiles WHERE lower(email) = ?", (email_norm,))
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this email address already exists."
            )

        user_id = str(uuid.uuid4())
        hashed = hash_password(req.password)
        now = datetime.datetime.utcnow().isoformat()
        assigned_role = "admin" if req.role == "admin" else "user"

        cursor.execute("""
        INSERT INTO profiles (id, email, password_hash, full_name, role, phone, address, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            email_norm,
            hashed,
            req.full_name.strip(),
            assigned_role,
            (req.phone or "").strip(),
            (req.address or "").strip(),
            now,
            now
        ))
        conn.commit()

        user_data = {
            "id": user_id,
            "email": email_norm,
            "full_name": req.full_name.strip(),
            "role": assigned_role,
            "phone": (req.phone or "").strip(),
            "address": (req.address or "").strip(),
            "created_at": now
        }

        token = create_access_token({"sub": user_id, "role": assigned_role, "email": email_norm})
        return {"access_token": token, "token_type": "bearer", "user": user_data}


@app.post("/api/auth/login", response_model=TokenResponse)
def login(req: LoginRequest):
    email_norm = req.email.strip().lower()
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM profiles WHERE lower(email) = ?", (email_norm,))
        row = cursor.fetchone()

        if not row or not verify_password(req.password, row["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        user_data = {
            "id": row["id"],
            "email": row["email"],
            "full_name": row["full_name"],
            "role": row["role"],
            "phone": row["phone"],
            "address": row["address"],
            "avatar_url": row["avatar_url"],
            "created_at": row["created_at"]
        }

        token = create_access_token({"sub": row["id"], "role": row["role"], "email": row["email"]})
        return {"access_token": token, "token_type": "bearer", "user": user_data}


@app.get("/api/auth/me")
def get_profile(current_user: Dict[str, Any] = Depends(get_current_user)):
    return {"user": current_user}


# -----------------------------------------------------------------------------
# AI IMAGE ANALYSIS ENDPOINTS
# -----------------------------------------------------------------------------

@app.post("/api/ai/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Accepts an uploaded e-waste image, stores it (Supabase Storage when available or local /uploads),
    and performs multimodal computer vision analysis via Google Gemini Vision API.
    """
    content_type = file.content_type or "image/jpeg"
    if not content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file must be a valid image (JPEG, PNG, WEBP)."
        )

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(contents) > 15 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image size exceeds 15MB limit."
        )

    file_extension = Path(file.filename or "image.jpg").suffix or ".jpg"
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    image_url = db.upload_image_to_storage(unique_filename, contents, content_type)

    try:
        analysis_result = analyze_ewaste_image(contents, mime_type=content_type)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc)
        )

    analysis_result["image_url"] = image_url

    return {
        "success": True,
        "image_url": image_url,
        "analysis": analysis_result
    }


# -----------------------------------------------------------------------------
# DEVICE MANAGEMENT & QR TRACKING
# -----------------------------------------------------------------------------

def _resolve_public_origin(request: Request) -> str:
    if FRONTEND_URL and "localhost" not in FRONTEND_URL and "127.0.0.1" not in FRONTEND_URL:
        return FRONTEND_URL.rstrip("/")
    proto = request.headers.get("x-forwarded-proto", request.url.scheme)
    host = request.headers.get("x-forwarded-host") or request.headers.get("host")
    if host:
        return f"{proto}://{host}".rstrip("/")
    return FRONTEND_URL.rstrip("/")


@app.post("/api/devices")
def create_device(
    req: DeviceCreateRequest,
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    device_id = str(uuid.uuid4())
    code_suffix = uuid.uuid4().hex[:6].upper()
    device_code = f"ECL-{datetime.datetime.utcnow().year}-{code_suffix}"

    tracking_url = f"{_resolve_public_origin(request)}/track/{device_code}"
    qr_data_url = generate_qr_code(tracking_url)
    now = datetime.datetime.utcnow().isoformat()

    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        INSERT INTO devices (
            id, device_code, user_id, image_url, device_category, device_type, brand_model,
            physical_condition, reuse_recommendation, repair_recommendation, recycling_recommendation,
            confidence_score, current_status, qr_code_url, estimated_co2_saved_kg, estimated_material_value,
            notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            device_id,
            device_code,
            current_user["id"],
            req.image_url or "/logo.jpg",
            req.device_category,
            req.device_type,
            req.brand_model or req.device_type,
            req.physical_condition,
            req.reuse_recommendation,
            req.repair_recommendation,
            req.recycling_recommendation,
            req.confidence_score if req.confidence_score is not None else 90.0,
            "AI Analysed",
            qr_data_url,
            req.estimated_co2_saved_kg if req.estimated_co2_saved_kg is not None else 12.5,
            req.estimated_material_value if req.estimated_material_value is not None else 25.0,
            req.notes or "",
            now,
            now
        ))

        cursor.execute("""
        INSERT INTO tracking_events (id, device_id, status, location, notes, actor_id, event_time, created_at)
        VALUES (?, ?, 'Registered', ?, ?, ?, ?, ?)
        """, (
            str(uuid.uuid4()),
            device_id,
            f"User Location: {current_user.get('address') or 'Customer Portal'}",
            "Device registered in EcoLoop circular system.",
            current_user["id"],
            now,
            now
        ))

        cursor.execute("""
        INSERT INTO tracking_events (id, device_id, status, location, notes, actor_id, event_time, created_at)
        VALUES (?, ?, 'AI Analysed', 'EcoLoop Vision Engine', ?, ?, ?, ?)
        """, (
            str(uuid.uuid4()),
            device_id,
            f"AI classification complete ({req.confidence_score}% confidence). Circular pathway identified.",
            current_user["id"],
            now,
            now
        ))

        conn.commit()

        cursor.execute("SELECT * FROM devices WHERE id = ?", (device_id,))
        row = cursor.fetchone()
        return dict(row)


@app.get("/api/devices")
def get_devices(
    status: Optional[str] = None,
    category: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        query = """
        SELECT d.*,
               p.full_name as owner_name, p.email as owner_email,
               p.full_name as user_name, p.email as user_email
        FROM devices d
        LEFT JOIN profiles p ON d.user_id = p.id
        WHERE 1=1
        """
        params: List[Any] = []

        if current_user["role"] != "admin":
            query += " AND d.user_id = ?"
            params.append(current_user["id"])

        if status:
            query += " AND d.current_status = ?"
            params.append(status)

        if category:
            query += " AND d.device_category = ?"
            params.append(category)

        query += " ORDER BY d.created_at DESC"
        cursor.execute(query, tuple(params))
        rows = cursor.fetchall()
        devices = [dict(r) for r in rows]
        return {"devices": devices, "total": len(devices)}


@app.get("/api/devices/{device_id}")
def get_device_detail(
    device_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        SELECT d.*,
               p.full_name as owner_name, p.email as owner_email, p.phone as owner_phone,
               p.full_name as user_name, p.email as user_email, p.phone as user_phone
        FROM devices d
        LEFT JOIN profiles p ON d.user_id = p.id
        WHERE d.id = ? OR d.device_code = ?
        """, (device_id, device_id))
        row = cursor.fetchone()

        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Device not found."
            )

        device_dict = dict(row)

        if current_user["role"] != "admin" and device_dict["user_id"] != current_user["id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to view this device."
            )

        cursor.execute("""
        SELECT pr.*, rp.name as recycler_name
        FROM pickup_requests pr
        LEFT JOIN recycler_partners rp ON pr.assigned_recycler_id = rp.id
        WHERE pr.device_id = ?
        ORDER BY pr.created_at DESC LIMIT 1
        """, (device_dict["id"],))
        pickup = cursor.fetchone()
        device_dict["pickup"] = dict(pickup) if pickup else None

        cursor.execute("""
        SELECT * FROM tracking_events
        WHERE device_id = ?
        ORDER BY event_time ASC
        """, (device_dict["id"],))
        events = cursor.fetchall()
        device_dict["tracking_events"] = [dict(e) for e in events]

        return device_dict


@app.patch("/api/devices/{device_id}/status")
def update_device_status(
    device_id: str,
    req: DeviceStatusUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin)
):
    if req.status not in VALID_DEVICE_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Must be one of: {', '.join(VALID_DEVICE_STATUSES)}"
        )

    now = datetime.datetime.utcnow().isoformat()

    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM devices WHERE id = ? OR device_code = ?", (device_id, device_id))
        device = cursor.fetchone()
        if not device:
            raise HTTPException(status_code=404, detail="Device not found")

        real_id = device["id"]

        cursor.execute("""
        UPDATE devices SET current_status = ?, updated_at = ? WHERE id = ?
        """, (req.status, now, real_id))

        cursor.execute("""
        INSERT INTO tracking_events (id, device_id, status, location, notes, actor_id, event_time, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            str(uuid.uuid4()),
            real_id,
            req.status,
            req.location or "EcoLoop Hub",
            req.notes or f"Status updated to {req.status} by Admin",
            current_user["id"],
            now,
            now
        ))

        if req.status in ["Recycled", "Reused"]:
            cursor.execute("SELECT id FROM recycling_certificates WHERE device_id = ?", (real_id,))
            if not cursor.fetchone():
                cert_code = f"CERT-{datetime.datetime.utcnow().year}-{uuid.uuid4().hex[:6].upper()}"
                cert_hash = uuid.uuid4().hex + uuid.uuid4().hex[:16]
                cursor.execute("""
                SELECT assigned_recycler_id FROM pickup_requests
                WHERE device_id = ? ORDER BY created_at DESC LIMIT 1
                """, (real_id,))
                pickup_row = cursor.fetchone()
                rec_id = pickup_row["assigned_recycler_id"] if pickup_row and pickup_row["assigned_recycler_id"] else "rec-001"
                cursor.execute("""
                INSERT INTO recycling_certificates (
                    id, certificate_code, device_id, user_id, recycler_id,
                    co2_reduction_kg, metals_recovered_g, verification_hash, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    str(uuid.uuid4()),
                    cert_code,
                    real_id,
                    device["user_id"],
                    rec_id,
                    device["estimated_co2_saved_kg"] or 15.0,
                    480.0,
                    cert_hash,
                    now
                ))

        conn.commit()
        return {"success": True, "new_status": req.status, "message": f"Device status updated to {req.status}"}


# -----------------------------------------------------------------------------
# COLLECTION & PICKUP REQUESTS
# -----------------------------------------------------------------------------

@app.post("/api/pickups")
def create_pickup_request(
    req: PickupCreateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM devices WHERE id = ?", (req.device_id,))
        device = cursor.fetchone()
        if not device:
            raise HTTPException(status_code=404, detail="Device not found.")
        if device["user_id"] != current_user["id"] and current_user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Unauthorized to schedule pickup for this device.")

        pickup_id = str(uuid.uuid4())
        code_suffix = uuid.uuid4().hex[:5].upper()
        request_code = f"REQ-{datetime.datetime.utcnow().year}-{code_suffix}"
        now = datetime.datetime.utcnow().isoformat()

        assigned_rec_id = req.assigned_recycler_id
        if not assigned_rec_id:
            cursor.execute("SELECT id FROM recycler_partners WHERE is_active = 1 LIMIT 1")
            rec_row = cursor.fetchone()
            if rec_row:
                assigned_rec_id = rec_row["id"]

        cursor.execute("""
        INSERT INTO pickup_requests (
            id, request_code, user_id, device_id, pickup_address, contact_phone,
            preferred_date, preferred_time_slot, status, assigned_recycler_id,
            special_instructions, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Requested', ?, ?, ?, ?)
        """, (
            pickup_id,
            request_code,
            current_user["id"],
            req.device_id,
            req.pickup_address,
            req.contact_phone,
            req.preferred_date,
            req.preferred_time_slot,
            assigned_rec_id,
            req.special_instructions or "",
            now,
            now
        ))

        cursor.execute("UPDATE devices SET current_status = 'Pickup Requested', updated_at = ? WHERE id = ?", (now, req.device_id))

        cursor.execute("""
        INSERT INTO tracking_events (id, device_id, status, location, notes, actor_id, event_time, created_at)
        VALUES (?, ?, 'Pickup Requested', ?, ?, ?, ?, ?)
        """, (
            str(uuid.uuid4()),
            req.device_id,
            req.pickup_address,
            f"Doorstep collection booked for {req.preferred_date} ({req.preferred_time_slot})",
            current_user["id"],
            now,
            now
        ))

        if assigned_rec_id:
            cursor.execute("""
            INSERT INTO recycler_assignments (id, pickup_id, recycler_id, status, assigned_at, notes)
            VALUES (?, ?, ?, 'Assigned', ?, 'Automatic optimal routing assignment')
            """, (str(uuid.uuid4()), pickup_id, assigned_rec_id, now))

        conn.commit()

        cursor.execute("SELECT * FROM pickup_requests WHERE id = ?", (pickup_id,))
        pickup_record = cursor.fetchone()
        return dict(pickup_record)


@app.get("/api/pickups")
def get_pickups(
    status: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        query = """
        SELECT pr.*,
               d.device_code, d.device_type, d.device_category, d.image_url,
               u.full_name as user_name, u.email as user_email,
               rp.name as recycler_name, rp.phone as recycler_phone
        FROM pickup_requests pr
        LEFT JOIN devices d ON pr.device_id = d.id
        LEFT JOIN profiles u ON pr.user_id = u.id
        LEFT JOIN recycler_partners rp ON pr.assigned_recycler_id = rp.id
        WHERE 1=1
        """
        params: List[Any] = []

        if current_user["role"] != "admin":
            query += " AND pr.user_id = ?"
            params.append(current_user["id"])

        if status:
            query += " AND pr.status = ?"
            params.append(status)

        query += " ORDER BY pr.created_at DESC"
        cursor.execute(query, tuple(params))
        rows = cursor.fetchall()
        pickups = [dict(r) for r in rows]
        return {"pickups": pickups, "total": len(pickups)}


@app.patch("/api/pickups/{pickup_id}/status")
def update_pickup_status(
    pickup_id: str,
    req: PickupStatusUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin)
):
    if req.status not in VALID_PICKUP_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid pickup status. Must be one of: {', '.join(VALID_PICKUP_STATUSES)}"
        )

    now = datetime.datetime.utcnow().isoformat()
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM pickup_requests WHERE id = ? OR request_code = ?", (pickup_id, pickup_id))
        pickup = cursor.fetchone()
        if not pickup:
            raise HTTPException(status_code=404, detail="Pickup request not found.")

        real_pickup_id = pickup["id"]
        device_id = pickup["device_id"]

        update_fields = ["status = ?", "updated_at = ?"]
        params: List[Any] = [req.status, now]

        if req.assigned_recycler_id:
            update_fields.append("assigned_recycler_id = ?")
            params.append(req.assigned_recycler_id)

        params.append(real_pickup_id)
        cursor.execute(f"UPDATE pickup_requests SET {', '.join(update_fields)} WHERE id = ?", tuple(params))

        if req.assigned_recycler_id:
            cursor.execute("""
            INSERT INTO recycler_assignments (id, pickup_id, recycler_id, status, assigned_at, notes)
            VALUES (?, ?, ?, 'Assigned', ?, ?)
            """, (
                str(uuid.uuid4()),
                real_pickup_id,
                req.assigned_recycler_id,
                now,
                req.notes or "Assigned by Admin dispatch"
            ))

        status_map = {
            "Scheduled": "Pickup Requested",
            "In Transit": "Collected",
            "Collected": "Collected",
            "Delivered": "At Recycling Centre"
        }
        new_dev_status = status_map.get(req.status)
        if new_dev_status:
            cursor.execute("UPDATE devices SET current_status = ?, updated_at = ? WHERE id = ?", (new_dev_status, now, device_id))
            cursor.execute("""
            INSERT INTO tracking_events (id, device_id, status, location, notes, actor_id, event_time, created_at)
            VALUES (?, ?, ?, 'Logistics Network', ?, ?, ?, ?)
            """, (
                str(uuid.uuid4()),
                device_id,
                new_dev_status,
                req.notes or f"Pickup marked {req.status}",
                current_user["id"],
                now,
                now
            ))

        conn.commit()
        return {"success": True, "status": req.status, "message": f"Pickup updated to {req.status}"}


# -----------------------------------------------------------------------------
# PUBLIC / QR CODE TRACKING
# -----------------------------------------------------------------------------

@app.get("/api/tracking/{device_id}")
def get_public_tracking(device_id: str):
    """
    Publicly accessible endpoint for QR code scans. Shows verification and timeline.
    """
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        SELECT d.id, d.device_code, d.device_category, d.device_type, d.brand_model,
               d.current_status, d.qr_code_url, d.image_url, d.estimated_co2_saved_kg,
               d.estimated_material_value, d.created_at,
               p.name as recycler_name, p.city as recycler_city
        FROM devices d
        LEFT JOIN pickup_requests pr ON d.id = pr.device_id
        LEFT JOIN recycler_partners p ON pr.assigned_recycler_id = p.id
        WHERE d.id = ? OR d.device_code = ?
        ORDER BY pr.created_at DESC LIMIT 1
        """, (device_id, device_id))
        device_row = cursor.fetchone()

        if not device_row:
            raise HTTPException(status_code=404, detail="Device not found.")

        device_dict = dict(device_row)

        cursor.execute("""
        SELECT id, status, location, notes, event_time
        FROM tracking_events
        WHERE device_id = ?
        ORDER BY event_time ASC
        """, (device_dict["id"],))
        events = [dict(e) for e in cursor.fetchall()]

        cursor.execute("SELECT * FROM recycling_certificates WHERE device_id = ?", (device_dict["id"],))
        cert = cursor.fetchone()
        cert_dict = dict(cert) if cert else None

        return {
            "device": device_dict,
            "events": events,
            "certificate": cert_dict
        }


@app.post("/api/qr/generate")
def create_qr_code(req: QRGenerateRequest, request: Request):
    code = req.device_code or "CUSTOM"
    target = req.data or req.custom_url or f"{_resolve_public_origin(request)}/track/{code}"
    data_url = generate_qr_code(target)
    return {
        "device_code": code,
        "qr_code_data_url": data_url,
        "qr_code_url": data_url,
        "target_url": target
    }


# -----------------------------------------------------------------------------
# RECYCLER PARTNERS
# -----------------------------------------------------------------------------

@app.get("/api/recyclers")
def get_recyclers():
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM recycler_partners WHERE is_active = 1 ORDER BY rating DESC")
        rows = cursor.fetchall()
        result = []
        for r in rows:
            rd = dict(r)
            rd["is_active"] = bool(rd["is_active"])
            try:
                rd["capabilities"] = json.loads(rd["capabilities"])
            except Exception:
                rd["capabilities"] = ["Electronics", "Batteries"]
            result.append(rd)
        return {"recyclers": result, "total": len(result)}


@app.post("/api/recyclers")
def create_recycler(
    req: RecyclerCreateRequest,
    current_user: Dict[str, Any] = Depends(require_admin)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        rec_id = str(uuid.uuid4())
        now = datetime.datetime.utcnow().isoformat()
        cursor.execute("""
        INSERT INTO recycler_partners (
            id, name, contact_person, email, phone, address, city, state,
            license_number, capabilities, rating, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
        """, (
            rec_id,
            req.name,
            req.contact_person,
            req.email,
            req.phone,
            req.address,
            req.city,
            req.state or "",
            req.license_number,
            json.dumps(req.capabilities),
            req.rating or 4.8,
            now,
            now
        ))
        conn.commit()
        cursor.execute("SELECT * FROM recycler_partners WHERE id = ?", (rec_id,))
        created = dict(cursor.fetchone())
        created["is_active"] = bool(created["is_active"])
        created["capabilities"] = req.capabilities
        return created


# -----------------------------------------------------------------------------
# DASHBOARD METRICS & ENVIRONMENTAL IMPACT
# -----------------------------------------------------------------------------

@app.get("/api/dashboard/user")
def get_user_dashboard(current_user: Dict[str, Any] = Depends(get_current_user)):
    user_id = current_user["id"]
    with db.get_connection() as conn:
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) as cnt FROM devices WHERE user_id = ?", (user_id,))
        total_devices = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COUNT(*) as cnt FROM devices WHERE user_id = ? AND current_status IN ('Recycled', 'Reused')", (user_id,))
        total_recycled = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COUNT(*) as cnt FROM pickup_requests WHERE user_id = ? AND status NOT IN ('Delivered', 'Cancelled')", (user_id,))
        active_pickups = cursor.fetchone()["cnt"]

        cursor.execute("""
        SELECT COALESCE(SUM(estimated_co2_saved_kg), 0) as co2,
               COALESCE(SUM(estimated_material_value), 0) as value
        FROM devices WHERE user_id = ?
        """, (user_id,))
        impact_row = cursor.fetchone()
        co2_saved = round(float(impact_row["co2"]), 1)
        material_value = round(float(impact_row["value"]), 2)

        cursor.execute("SELECT * FROM devices WHERE user_id = ? ORDER BY created_at DESC LIMIT 5", (user_id,))
        recent_devices = [dict(d) for d in cursor.fetchall()]

        cursor.execute("""
        SELECT pr.*, d.device_code, d.device_type
        FROM pickup_requests pr
        LEFT JOIN devices d ON pr.device_id = d.id
        WHERE pr.user_id = ?
        ORDER BY pr.created_at DESC LIMIT 5
        """, (user_id,))
        recent_pickups = [dict(p) for p in cursor.fetchall()]

        green_points = int(co2_saved * 10 + total_recycled * 50)

        return {
            "stats": {
                "total_devices": total_devices,
                "recycled_devices": total_recycled,
                "active_pickups": active_pickups,
                "co2_saved_kg": co2_saved,
                "material_value_usd": material_value,
                "green_points": green_points
            },
            "recent_devices": recent_devices,
            "recent_pickups": recent_pickups
        }


@app.get("/api/dashboard/admin")
def get_admin_dashboard(current_user: Dict[str, Any] = Depends(require_admin)):
    with db.get_connection() as conn:
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) as cnt FROM profiles")
        total_users = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COUNT(*) as cnt FROM devices")
        total_devices = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COUNT(*) as cnt FROM pickup_requests WHERE status NOT IN ('Delivered', 'Cancelled')")
        active_pickups = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COUNT(*) as cnt FROM pickup_requests WHERE status = 'Delivered'")
        completed_pickups = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COUNT(*) as cnt FROM recycler_partners WHERE is_active = 1")
        total_partners = cursor.fetchone()["cnt"]

        cursor.execute("SELECT COALESCE(SUM(estimated_co2_saved_kg), 0) as co2, COALESCE(SUM(estimated_material_value), 0) as val FROM devices")
        agg = cursor.fetchone()
        total_co2 = round(float(agg["co2"]), 1)
        total_value = round(float(agg["val"]), 2)

        cursor.execute("SELECT current_status, COUNT(*) as cnt FROM devices GROUP BY current_status")
        status_distribution = {r["current_status"]: r["cnt"] for r in cursor.fetchall()}

        cursor.execute("SELECT device_category, COUNT(*) as cnt FROM devices GROUP BY device_category")
        category_breakdown = {r["device_category"]: r["cnt"] for r in cursor.fetchall()}

        cursor.execute("""
        SELECT te.id, te.status, te.location, te.notes, te.event_time, d.device_code, d.device_type
        FROM tracking_events te
        JOIN devices d ON te.device_id = d.id
        ORDER BY te.event_time DESC LIMIT 10
        """)
        recent_activity = [dict(a) for a in cursor.fetchall()]

        return {
            "stats": {
                "total_users": total_users,
                "total_devices": total_devices,
                "active_pickups": active_pickups,
                "completed_pickups": completed_pickups,
                "total_partners": total_partners,
                "total_co2_saved_kg": total_co2,
                "total_economic_value_usd": total_value
            },
            "status_distribution": status_distribution,
            "category_breakdown": category_breakdown,
            "recent_activity": recent_activity
        }


@app.get("/api/impact")
def get_global_impact():
    """
    Global platform circular economy and environmental footprint metrics computed from database records.
    """
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        SELECT COUNT(*) as devices,
               COALESCE(SUM(estimated_co2_saved_kg), 0) as co2,
               COALESCE(SUM(estimated_material_value), 0) as val
        FROM devices
        """)
        row = cursor.fetchone()

        cursor.execute("SELECT COALESCE(SUM(metals_recovered_g), 0) as metals FROM recycling_certificates")
        cert_metals = float(cursor.fetchone()["metals"])

        dev_count = int(row["devices"])
        total_co2 = round(float(row["co2"]), 2)
        trees_equivalent = round(total_co2 / 21.77, 1)
        water_saved_liters = round(dev_count * 120.0, 1)
        toxic_lead_diverted_kg = round(dev_count * 0.45, 2)
        precious_metals_reclaimed_g = round(cert_metals + (dev_count * 35.0), 1)

        return {
            "impact_metrics": {
                "total_devices_diverted": dev_count,
                "co2_emissions_avoided_kg": total_co2,
                "equivalent_trees_planted": trees_equivalent,
                "water_preserved_liters": water_saved_liters,
                "toxic_lead_diverted_kg": toxic_lead_diverted_kg,
                "precious_metals_reclaimed_g": precious_metals_reclaimed_g
            },
            "sdg_alignment": [
                {"goal": "SDG 12", "name": "Responsible Consumption & Production", "badge": "Core Focus"},
                {"goal": "SDG 13", "name": "Climate Action", "badge": "High Impact"},
                {"goal": "SDG 11", "name": "Sustainable Cities & Communities", "badge": "Active"},
                {"goal": "SDG 9", "name": "Industry, Innovation & Infrastructure", "badge": "Active"}
            ]
        }


# -----------------------------------------------------------------------------
# ADMIN USER MANAGEMENT
# -----------------------------------------------------------------------------

@app.get("/api/admin/users")
def list_users(current_user: Dict[str, Any] = Depends(require_admin)):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        SELECT p.id, p.email, p.full_name, p.role, p.phone, p.address, p.created_at,
               (SELECT COUNT(*) FROM devices WHERE user_id = p.id) as device_count,
               (SELECT COUNT(*) FROM pickup_requests WHERE user_id = p.id) as pickup_count
        FROM profiles p
        ORDER BY p.created_at DESC
        """)
        users = cursor.fetchall()
        return {"users": [dict(u) for u in users], "total": len(users)}


@app.patch("/api/admin/users/{user_id}/role")
def update_user_role(
    user_id: str,
    role: str = Query(..., pattern="^(user|admin)$"),
    current_user: Dict[str, Any] = Depends(require_admin)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE profiles SET role = ?, updated_at = datetime('now') WHERE id = ?", (role, user_id))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="User not found.")
        conn.commit()
        return {"success": True, "user_id": user_id, "new_role": role, "message": f"User role updated to {role}"}


# -----------------------------------------------------------------------------
# CERTIFICATES
# -----------------------------------------------------------------------------

@app.get("/api/certificates")
def list_certificates(current_user: Dict[str, Any] = Depends(get_current_user)):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        query = """
        SELECT rc.*, d.device_code, d.device_type, d.brand_model,
               p.full_name as user_name, rp.name as recycler_name
        FROM recycling_certificates rc
        JOIN devices d ON rc.device_id = d.id
        JOIN profiles p ON rc.user_id = p.id
        LEFT JOIN recycler_partners rp ON rc.recycler_id = rp.id
        WHERE 1=1
        """
        params: List[Any] = []
        if current_user["role"] != "admin":
            query += " AND rc.user_id = ?"
            params.append(current_user["id"])

        query += " ORDER BY rc.issued_date DESC"
        cursor.execute(query, tuple(params))
        return {"certificates": [dict(r) for r in cursor.fetchall()]}


@app.post("/api/certificates")
def issue_certificate(
    req: CertificateCreateRequest,
    current_user: Dict[str, Any] = Depends(require_admin)
):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM devices WHERE id = ?", (req.device_id,))
        device = cursor.fetchone()
        if not device:
            raise HTTPException(status_code=404, detail="Device not found.")

        cert_id = str(uuid.uuid4())
        cert_code = f"CERT-{datetime.datetime.utcnow().year}-{uuid.uuid4().hex[:6].upper()}"
        v_hash = uuid.uuid4().hex + uuid.uuid4().hex[:16]
        now = datetime.datetime.utcnow().isoformat()

        cursor.execute("""
        INSERT INTO recycling_certificates (
            id, certificate_code, device_id, user_id, recycler_id,
            co2_reduction_kg, metals_recovered_g, verification_hash, created_at
        ) VALUES (?, ?, ?, ?, 'rec-001', ?, ?, ?, ?)
        """, (
            cert_id,
            cert_code,
            req.device_id,
            device["user_id"],
            req.co2_reduction_kg or 15.0,
            req.metals_recovered_g or 450.0,
            v_hash,
            now
        ))
        conn.commit()
        cursor.execute("SELECT * FROM recycling_certificates WHERE id = ?", (cert_id,))
        return dict(cursor.fetchone())


@app.get("/api/certificates/{device_id}")
def get_certificate(device_id: str):
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        SELECT rc.*, d.device_code, d.device_type, d.brand_model, p.full_name as user_name, rp.name as recycler_name
        FROM recycling_certificates rc
        JOIN devices d ON rc.device_id = d.id
        JOIN profiles p ON rc.user_id = p.id
        LEFT JOIN recycler_partners rp ON rc.recycler_id = rp.id
        WHERE rc.device_id = ? OR rc.certificate_code = ? OR d.device_code = ?
        """, (device_id, device_id, device_id))
        cert = cursor.fetchone()
        if not cert:
            raise HTTPException(status_code=404, detail="No certificate found for this device.")
        return {"certificate": dict(cert)}


# -----------------------------------------------------------------------------
# UNIFIED FRONTEND SPA SERVING (FOR DOCKER / RAILWAY DEPLOYMENT)
# -----------------------------------------------------------------------------

if STATIC_DIR.exists():
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="frontend_assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path == "api" or full_path.startswith("api/") or full_path.startswith("uploads/"):
            raise HTTPException(status_code=404, detail="Not Found")

        static_root = STATIC_DIR.resolve()
        if full_path:
            candidate = (static_root / full_path).resolve()
            if candidate.is_file() and (static_root in candidate.parents or candidate == static_root):
                return FileResponse(str(candidate))

        index_file = static_root / "index.html"
        if index_file.is_file():
            return FileResponse(str(index_file))
        raise HTTPException(status_code=404, detail="Frontend build not found")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=HOST, port=PORT, reload=True)
