from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Mad Max World Affiliate Portal API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class AffiliateClick(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_agent: Optional[str] = None
    ip_address: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    referrer: Optional[str] = None
    link_type: Optional[str] = None  # "banned_video" or "alex_jones_store"

class AffiliateClickCreate(BaseModel):
    user_agent: Optional[str] = None
    ip_address: Optional[str] = None
    referrer: Optional[str] = None
    link_type: Optional[str] = None

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Affiliate tracking endpoints
@api_router.post("/track-click", response_model=AffiliateClick)
async def track_affiliate_click(click_data: AffiliateClickCreate):
    """Track when someone clicks the affiliate link"""
    try:
        click_dict = click_data.dict()
        click_obj = AffiliateClick(**click_dict)
        await db.affiliate_clicks.insert_one(click_obj.dict())
        return click_obj
    except Exception as e:
        logging.error(f"Error tracking affiliate click: {e}")
        raise HTTPException(status_code=500, detail="Failed to track click")

@api_router.get("/analytics", response_model=dict)
async def get_affiliate_analytics():
    """Get basic analytics for both affiliate links"""
    try:
        # Count total clicks
        total_clicks = await db.affiliate_clicks.count_documents({})
        
        # Count clicks by link type
        banned_video_clicks = await db.affiliate_clicks.count_documents({
            "link_type": "banned_video"
        })
        alex_jones_store_clicks = await db.affiliate_clicks.count_documents({
            "link_type": "alex_jones_store"
        })
        infowars_store_clicks = await db.affiliate_clicks.count_documents({
            "link_type": "infowars_store"
        })
        
        # Get clicks from last 24 hours
        from datetime import timedelta
        yesterday = datetime.utcnow() - timedelta(days=1)
        recent_clicks = await db.affiliate_clicks.count_documents({
            "timestamp": {"$gte": yesterday}
        })
        
        # Get clicks from last 7 days
        last_week = datetime.utcnow() - timedelta(days=7)
        weekly_clicks = await db.affiliate_clicks.count_documents({
            "timestamp": {"$gte": last_week}
        })
        
        return {
            "total_clicks": total_clicks,
            "clicks_24h": recent_clicks,
            "clicks_7d": weekly_clicks,
            "banned_video_clicks": banned_video_clicks,
            "alex_jones_store_clicks": alex_jones_store_clicks,
            "infowars_store_clicks": infowars_store_clicks,
            "links": {
                "truth_above_polls": "banned.video",
                "nutritional_wholes": "thealexjonesstore.com/madmaxworld",
                "infowars_store": "infowarsstore.com"
            }
        }
    except Exception as e:
        logging.error(f"Error getting analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to get analytics")

# Original routes
@api_router.get("/")
async def root():
    return {
        "message": "InfoWars Dual Tunnel Portal API",
        "portals": {
            "truth_above_polls": "banned.video",
            "nutritional_wholes": "thealexjonesstore.com/madmaxworld"
        },
        "status": "operational"
    }

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()