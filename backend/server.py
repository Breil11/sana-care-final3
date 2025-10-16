from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from enum import Enum
import socketio
import aiofiles
from PIL import Image
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'sanacare-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 72

# File upload configuration
UPLOAD_DIR = Path('/app/uploads')
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}
MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5MB

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Socket.IO setup for real-time messaging
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*',
    logger=True,
    engineio_logger=True
)
socket_app = socketio.ASGIApp(sio, other_asgi_app=app)

# Enums
class UserRole(str, Enum):
    ADMIN = "admin"
    NURSE = "nurse"
    CAREGIVER = "caregiver"

class UserStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class ScheduleStatus(str, Enum):
    AVAILABLE = "available"
    BOOKED = "booked"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class ExchangeStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"

class NotificationType(str, Enum):
    APPROVAL = "approval"
    REJECTION = "rejection"
    MESSAGE = "message"
    SCHEDULE = "schedule"
    EXCHANGE = "exchange"
    PAYSLIP = "payslip"

# Pydantic Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: str
    address: str
    role: UserRole

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    first_name: str
    last_name: str
    phone: str
    address: str
    role: UserRole
    status: UserStatus = UserStatus.PENDING
    profile_photo: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    approved_at: Optional[datetime] = None
    approved_by: Optional[str] = None

class Institution(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: str
    contact: str
    type: str
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class InstitutionCreate(BaseModel):
    name: str
    address: str
    contact: str
    type: str

class Schedule(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    institution_id: str
    date: str  # YYYY-MM-DD
    time_start: str  # HH:MM
    time_end: str  # HH:MM
    status: ScheduleStatus = ScheduleStatus.AVAILABLE
    service_type: str
    tarif_base: float
    deplacement_cost: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ScheduleCreate(BaseModel):
    institution_id: str
    date: str
    time_start: str
    time_end: str
    service_type: str
    tarif_base: float
    deplacement_cost: float = 0.0

class Message(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    from_user_id: str
    to_user_id: str
    content: str
    read_status: bool = False
    conversation_id: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MessageCreate(BaseModel):
    to_user_id: str
    content: str

class Payslip(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    period_start: str
    period_end: str
    total_hours: float
    gross_amount: float
    commission_percent: float = 7.0
    commission_amount: float
    net_amount: float
    services_list: List[dict]
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: NotificationType
    message: str
    read_status: bool = False
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Team(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    referent_user_id: str
    members: List[str] = []
    institution_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TeamCreate(BaseModel):
    name: str
    referent_user_id: str
    members: List[str] = []
    institution_id: str

class ServiceExchange(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    from_user_id: str
    to_user_id: str
    schedule_id: str
    status: ExchangeStatus = ExchangeStatus.PENDING
    reason: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    responded_at: Optional[datetime] = None

class ExchangeCreate(BaseModel):
    to_user_id: str
    schedule_id: str
    reason: str

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_token(token)
    user = await db.users.find_one({"id": payload['user_id']}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

async def get_admin_user(user: dict = Depends(get_current_user)):
    if user['role'] != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

async def send_email_simulation(to_email: str, subject: str, body: str):
    """Simulate email sending with logging"""
    logger.info(f"[EMAIL SIMULATION]")
    logger.info(f"To: {to_email}")
    logger.info(f"Subject: {subject}")
    logger.info(f"Body: {body}")
    logger.info(f"[END EMAIL]")

async def create_notification(user_id: str, type: NotificationType, message: str):
    notification = Notification(
        user_id=user_id,
        type=type,
        message=message
    )
    doc = notification.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.notifications.insert_one(doc)
    
    # Emit socket event
    await sio.emit('notification', {'message': message, 'type': type}, room=user_id)

# Authentication Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if email exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        phone=user_data.phone,
        address=user_data.address,
        role=user_data.role
    )
    
    # Store password hash separately
    password_hash = hash_password(user_data.password)
    
    doc = user.model_dump()
    doc['password_hash'] = password_hash
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    # Notify admins
    admins = await db.users.find({"role": "admin"}, {"_id": 0}).to_list(100)
    for admin in admins:
        await create_notification(
            admin['id'],
            NotificationType.APPROVAL,
            f"New user registration: {user.first_name} {user.last_name} ({user.role})"
        )
        await send_email_simulation(
            admin['email'],
            "New User Registration",
            f"{user.first_name} {user.last_name} has registered as {user.role}. Please approve."
        )
    
    return {"message": "Registration successful. Waiting for admin approval.", "user_id": user.id}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user['status'] != UserStatus.APPROVED:
        raise HTTPException(status_code=403, detail=f"Account status: {user['status']}. Please wait for admin approval.")
    
    token = create_token(user['id'], user['role'])
    
    # Remove password hash from response
    user.pop('password_hash', None)
    
    return {"token": token, "user": user}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    user.pop('password_hash', None)
    return user

# User Management Routes
@api_router.get("/users", response_model=List[User])
async def get_users(user: dict = Depends(get_current_user)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    for u in users:
        if isinstance(u.get('created_at'), str):
            u['created_at'] = datetime.fromisoformat(u['created_at'])
        if u.get('approved_at') and isinstance(u['approved_at'], str):
            u['approved_at'] = datetime.fromisoformat(u['approved_at'])
    return users

@api_router.post("/users/{user_id}/approve")
async def approve_user(user_id: str, admin: dict = Depends(get_admin_user)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.users.update_one(
        {"id": user_id},
        {"$set": {
            "status": UserStatus.APPROVED,
            "approved_at": datetime.now(timezone.utc).isoformat(),
            "approved_by": admin['id']
        }}
    )
    
    # Notify user
    await create_notification(
        user_id,
        NotificationType.APPROVAL,
        "Your account has been approved. You can now login."
    )
    await send_email_simulation(
        user['email'],
        "Account Approved",
        "Your Sana-Care account has been approved. You can now access the platform."
    )
    
    return {"message": "User approved"}

@api_router.post("/users/{user_id}/reject")
async def reject_user(user_id: str, admin: dict = Depends(get_admin_user)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.users.update_one(
        {"id": user_id},
        {"$set": {"status": UserStatus.REJECTED}}
    )
    
    # Notify user
    await create_notification(
        user_id,
        NotificationType.REJECTION,
        "Your account registration was rejected."
    )
    await send_email_simulation(
        user['email'],
        "Account Rejected",
        "Unfortunately, your Sana-Care registration was not approved."
    )
    
    return {"message": "User rejected"}

@api_router.post("/users/upload-photo")
async def upload_photo(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    # Validate file
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Invalid file type. Only JPG, PNG, WEBP allowed.")
    
    # Read and validate file size
    contents = await file.read()
    if len(contents) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Max 5MB.")
    
    # Process image with PIL
    try:
        img = Image.open(io.BytesIO(contents))
        img.thumbnail((500, 500))
        
        # Save image
        filename = f"{user['id']}{file_ext}"
        filepath = UPLOAD_DIR / filename
        img.save(filepath)
        
        # Update user profile
        photo_url = f"/uploads/{filename}"
        await db.users.update_one(
            {"id": user['id']},
            {"$set": {"profile_photo": photo_url}}
        )
        
        return {"photo_url": photo_url}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid image file")

# Institution Routes
@api_router.post("/institutions", response_model=Institution)
async def create_institution(data: InstitutionCreate, user: dict = Depends(get_admin_user)):
    institution = Institution(
        name=data.name,
        address=data.address,
        contact=data.contact,
        type=data.type,
        created_by=user['id']
    )
    doc = institution.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.institutions.insert_one(doc)
    return institution

@api_router.get("/institutions", response_model=List[Institution])
async def get_institutions(user: dict = Depends(get_current_user)):
    institutions = await db.institutions.find({}, {"_id": 0}).to_list(1000)
    for inst in institutions:
        if isinstance(inst.get('created_at'), str):
            inst['created_at'] = datetime.fromisoformat(inst['created_at'])
    return institutions

# Schedule Routes
@api_router.post("/schedules", response_model=Schedule)
async def create_schedule(data: ScheduleCreate, user: dict = Depends(get_current_user)):
    schedule = Schedule(
        user_id=user['id'],
        institution_id=data.institution_id,
        date=data.date,
        time_start=data.time_start,
        time_end=data.time_end,
        service_type=data.service_type,
        tarif_base=data.tarif_base,
        deplacement_cost=data.deplacement_cost
    )
    doc = schedule.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.schedules.insert_one(doc)
    return schedule

@api_router.get("/schedules", response_model=List[Schedule])
async def get_schedules(user: dict = Depends(get_current_user)):
    # Get user's schedules if not admin
    query = {} if user['role'] == UserRole.ADMIN else {"user_id": user['id']}
    schedules = await db.schedules.find(query, {"_id": 0}).to_list(1000)
    for s in schedules:
        if isinstance(s.get('created_at'), str):
            s['created_at'] = datetime.fromisoformat(s['created_at'])
    return schedules

@api_router.put("/schedules/{schedule_id}/status")
async def update_schedule_status(schedule_id: str, status: ScheduleStatus, user: dict = Depends(get_current_user)):
    schedule = await db.schedules.find_one({"id": schedule_id})
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    await db.schedules.update_one(
        {"id": schedule_id},
        {"$set": {"status": status}}
    )
    return {"message": "Schedule updated"}

# Message Routes
@api_router.post("/messages", response_model=Message)
async def send_message(data: MessageCreate, user: dict = Depends(get_current_user)):
    # Check if recipient exists
    recipient = await db.users.find_one({"id": data.to_user_id})
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")
    
    # Create conversation ID
    conv_id = '-'.join(sorted([user['id'], data.to_user_id]))
    
    message = Message(
        from_user_id=user['id'],
        to_user_id=data.to_user_id,
        content=data.content,
        conversation_id=conv_id
    )
    doc = message.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.messages.insert_one(doc)
    
    # Notify recipient
    await create_notification(
        data.to_user_id,
        NotificationType.MESSAGE,
        f"New message from {user['first_name']} {user['last_name']}"
    )
    
    # Emit real-time message
    await sio.emit('new_message', message.model_dump(mode='json'), room=data.to_user_id)
    
    return message

@api_router.get("/messages/conversations")
async def get_conversations(user: dict = Depends(get_current_user)):
    # Get all messages involving current user
    messages = await db.messages.find(
        {"$or": [{"from_user_id": user['id']}, {"to_user_id": user['id']}]},
        {"_id": 0}
    ).to_list(10000)
    
    # Group by conversation
    conversations = {}
    for msg in messages:
        conv_id = msg['conversation_id']
        if conv_id not in conversations:
            conversations[conv_id] = []
        if isinstance(msg.get('timestamp'), str):
            msg['timestamp'] = datetime.fromisoformat(msg['timestamp'])
        conversations[conv_id].append(msg)
    
    # Get other user info for each conversation
    result = []
    for conv_id, msgs in conversations.items():
        other_user_id = conv_id.replace(user['id'], '').replace('-', '')
        other_user = await db.users.find_one({"id": other_user_id}, {"_id": 0, "password_hash": 0})
        result.append({
            "conversation_id": conv_id,
            "other_user": other_user,
            "messages": sorted(msgs, key=lambda x: x['timestamp'])
        })
    
    return result

@api_router.put("/messages/{message_id}/read")
async def mark_message_read(message_id: str, user: dict = Depends(get_current_user)):
    await db.messages.update_one(
        {"id": message_id, "to_user_id": user['id']},
        {"$set": {"read_status": True}}
    )
    return {"message": "Marked as read"}

# Payslip Routes
@api_router.post("/payslips/generate")
async def generate_payslip(user_id: str, period_start: str, period_end: str, admin: dict = Depends(get_admin_user)):
    # Get completed schedules for period
    schedules = await db.schedules.find({
        "user_id": user_id,
        "status": ScheduleStatus.COMPLETED,
        "date": {"$gte": period_start, "$lte": period_end}
    }, {"_id": 0}).to_list(1000)
    
    if not schedules:
        raise HTTPException(status_code=404, detail="No completed services for this period")
    
    # Calculate totals
    total_hours = 0
    gross_amount = 0
    services_list = []
    
    for schedule in schedules:
        # Calculate hours (simplified)
        start_h, start_m = map(int, schedule['time_start'].split(':'))
        end_h, end_m = map(int, schedule['time_end'].split(':'))
        hours = (end_h * 60 + end_m - start_h * 60 - start_m) / 60
        
        amount = schedule['tarif_base'] + schedule['deplacement_cost']
        
        total_hours += hours
        gross_amount += amount
        services_list.append({
            "date": schedule['date'],
            "service_type": schedule['service_type'],
            "hours": hours,
            "amount": amount
        })
    
    # Calculate commission
    commission_amount = gross_amount * 0.07
    net_amount = gross_amount - commission_amount
    
    payslip = Payslip(
        user_id=user_id,
        period_start=period_start,
        period_end=period_end,
        total_hours=total_hours,
        gross_amount=gross_amount,
        commission_amount=commission_amount,
        net_amount=net_amount,
        services_list=services_list
    )
    
    doc = payslip.model_dump()
    doc['generated_at'] = doc['generated_at'].isoformat()
    await db.payslips.insert_one(doc)
    
    # Notify user
    await create_notification(
        user_id,
        NotificationType.PAYSLIP,
        f"Your payslip for {period_start} to {period_end} is ready"
    )
    
    return payslip

@api_router.get("/payslips", response_model=List[Payslip])
async def get_payslips(user: dict = Depends(get_current_user)):
    query = {} if user['role'] == UserRole.ADMIN else {"user_id": user['id']}
    payslips = await db.payslips.find(query, {"_id": 0}).to_list(1000)
    for p in payslips:
        if isinstance(p.get('generated_at'), str):
            p['generated_at'] = datetime.fromisoformat(p['generated_at'])
    return payslips

# Notification Routes
@api_router.get("/notifications", response_model=List[Notification])
async def get_notifications(user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find(
        {"user_id": user['id']},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(100)
    for n in notifications:
        if isinstance(n.get('timestamp'), str):
            n['timestamp'] = datetime.fromisoformat(n['timestamp'])
    return notifications

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, user: dict = Depends(get_current_user)):
    await db.notifications.update_one(
        {"id": notification_id, "user_id": user['id']},
        {"$set": {"read_status": True}}
    )
    return {"message": "Marked as read"}

@api_router.delete("/notifications")
async def clear_notifications(user: dict = Depends(get_current_user)):
    await db.notifications.delete_many({"user_id": user['id'], "read_status": True})
    return {"message": "Notifications cleared"}

# Team Routes
@api_router.post("/teams", response_model=Team)
async def create_team(data: TeamCreate, user: dict = Depends(get_admin_user)):
    team = Team(
        name=data.name,
        referent_user_id=data.referent_user_id,
        members=data.members,
        institution_id=data.institution_id
    )
    doc = team.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.teams.insert_one(doc)
    return team

@api_router.get("/teams", response_model=List[Team])
async def get_teams(user: dict = Depends(get_current_user)):
    teams = await db.teams.find({}, {"_id": 0}).to_list(1000)
    for t in teams:
        if isinstance(t.get('created_at'), str):
            t['created_at'] = datetime.fromisoformat(t['created_at'])
    return teams

# Exchange Routes
@api_router.post("/exchanges", response_model=ServiceExchange)
async def create_exchange(data: ExchangeCreate, user: dict = Depends(get_current_user)):
    # Verify schedule exists
    schedule = await db.schedules.find_one({"id": data.schedule_id, "user_id": user['id']})
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    exchange = ServiceExchange(
        from_user_id=user['id'],
        to_user_id=data.to_user_id,
        schedule_id=data.schedule_id,
        reason=data.reason
    )
    doc = exchange.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.exchanges.insert_one(doc)
    
    # Notify recipient
    await create_notification(
        data.to_user_id,
        NotificationType.EXCHANGE,
        f"{user['first_name']} {user['last_name']} wants to exchange a service with you"
    )
    
    return exchange

@api_router.get("/exchanges", response_model=List[ServiceExchange])
async def get_exchanges(user: dict = Depends(get_current_user)):
    exchanges = await db.exchanges.find(
        {"$or": [{"from_user_id": user['id']}, {"to_user_id": user['id']}]},
        {"_id": 0}
    ).to_list(1000)
    for e in exchanges:
        if isinstance(e.get('created_at'), str):
            e['created_at'] = datetime.fromisoformat(e['created_at'])
        if e.get('responded_at') and isinstance(e['responded_at'], str):
            e['responded_at'] = datetime.fromisoformat(e['responded_at'])
    return exchanges

@api_router.put("/exchanges/{exchange_id}/respond")
async def respond_to_exchange(exchange_id: str, accept: bool, user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": exchange_id, "to_user_id": user['id']})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    
    status = ExchangeStatus.ACCEPTED if accept else ExchangeStatus.REJECTED
    await db.exchanges.update_one(
        {"id": exchange_id},
        {"$set": {
            "status": status,
            "responded_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # If accepted, swap schedules
    if accept:
        await db.schedules.update_one(
            {"id": exchange['schedule_id']},
            {"$set": {"user_id": user['id']}}
        )
    
    # Notify requester
    await create_notification(
        exchange['from_user_id'],
        NotificationType.EXCHANGE,
        f"Your exchange request was {'accepted' if accept else 'rejected'}"
    )
    
    return {"message": f"Exchange {'accepted' if accept else 'rejected'}"}

# Dashboard Stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(user: dict = Depends(get_current_user)):
    if user['role'] == UserRole.ADMIN:
        total_users = await db.users.count_documents({})
        pending_approvals = await db.users.count_documents({"status": UserStatus.PENDING})
        total_institutions = await db.institutions.count_documents({})
        total_schedules = await db.schedules.count_documents({})
        
        # Calculate total revenue (7% commission)
        payslips = await db.payslips.find({}, {"_id": 0, "commission_amount": 1}).to_list(10000)
        total_revenue = sum(p.get('commission_amount', 0) for p in payslips)
        
        return {
            "total_users": total_users,
            "pending_approvals": pending_approvals,
            "total_institutions": total_institutions,
            "total_schedules": total_schedules,
            "total_revenue": total_revenue
        }
    else:
        my_schedules = await db.schedules.count_documents({"user_id": user['id']})
        completed = await db.schedules.count_documents({"user_id": user['id'], "status": ScheduleStatus.COMPLETED})
        unread_messages = await db.messages.count_documents({"to_user_id": user['id'], "read_status": False})
        unread_notifications = await db.notifications.count_documents({"user_id": user['id'], "read_status": False})
        
        return {
            "my_schedules": my_schedules,
            "completed_schedules": completed,
            "unread_messages": unread_messages,
            "unread_notifications": unread_notifications
        }

# Socket.IO events
@sio.event
async def connect(sid, environ):
    logger.info(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    logger.info(f"Client disconnected: {sid}")

@sio.event
async def join(sid, data):
    user_id = data.get('user_id')
    if user_id:
        sio.enter_room(sid, user_id)
        logger.info(f"User {user_id} joined room")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files
from fastapi.staticfiles import StaticFiles
app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()