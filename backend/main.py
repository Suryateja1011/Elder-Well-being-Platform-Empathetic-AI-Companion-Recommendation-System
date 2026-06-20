import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Literal
from transformers import pipeline
import database
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load local .env variables
load_dotenv()

# 1. Initialize SQLite Database
database.init_db()

# 2. Initialize FastAPI App
app = FastAPI(
    title="Elder Well-being Platform Unified API",
    description="Combined Sentiment Analysis, Loneliness Assessment, and Stateful Chat Engine running locally."
)

# 3. Configure Cross-Origin Resource Sharing (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Load Engine 1: Sentiment Classifier (Context-Aware)
print("[Model] Loading Advanced Context-Aware Sentiment Model...")
sentiment_classifier = pipeline("text-classification", model="cardiffnlp/twitter-roberta-base-sentiment-latest")

# 5. Load Engine 2: Gemini Chat Companion Client
client = None
api_key = os.getenv("GEMINI_API_KEY")

if not api_key or api_key == "YOUR_GEMINI_API_KEY_HERE":
    print("[WARNING] GEMINI_API_KEY is not configured or contains a default placeholder in .env!")
    print("Please set your valid Gemini API Key in: backend/.env")
else:
    try:
        # Initialize Google GenAI client (picks up GEMINI_API_KEY from environment)
        client = genai.Client()
        print("[Model] Gemini AI client successfully initialized and online!")
    except Exception as e:
        print(f"[Model] Error initializing Gemini client: {e}")
        client = None

# 6. Global Chat Memory Cache
# We will store message dictionaries with role and text keys: {"role": "user"|"model", "text": str}
chat_history_cache = []

class Activity(BaseModel):
    id: int = Field(description="Must be exactly 1, 2, or 3")
    title: str = Field(description="Clear, concise title of the activity")
    description: str = Field(description="2 sentences maximum explaining what to do and its gentle emotional benefit.")
    category: str = Field(description="Must be one of: 'Nature', 'Learning', 'Creativity', 'Social'")
    effort_level: str = Field(description="Must be one of: 'Low Friction', 'Mindful Step', 'Active Connection'")
    type: str = Field(description="Must be one of: 'Digital', 'Physical'")
    effort: str = Field(description="Human-readable description of the physical/social effort required.")

class ActivityRecommendations(BaseModel):
    recommendations: List[Activity] = Field(description="Precisely 3 tailored activity recommendations")

# 7. Pydantic Schemas for Request Validation
class JournalEntry(BaseModel):
    text: str

class ChatRequest(BaseModel):
    text: str

class AssessmentRequest(BaseModel):
    ucla1: int  # 1-3
    ucla2: int  # 1-3
    ucla3: int  # 1-3
    social_contacts: int  # Contacts per week
    exercise: int  # Exercise frequency (0-7 days/week)


# Mock activities directory for personalized recommendations
ACTIVITIES = [
    {
        "id": 1,
        "title": "Interactive Story Circle",
        "description": "Share stories and memories with other community members and students in a virtual weekly circle.",
        "category": "Intergenerational",
        "type": "Digital",
        "effort": "Low-pressure social"
    },
    {
        "id": 2,
        "title": "Local Senior Nature Walk",
        "description": "A light morning walk through local parks led by community volunteers. Great for physical and social wellbeing.",
        "category": "Active & Hobbies",
        "type": "Physical",
        "effort": "Moderate physical & high social"
    },
    {
        "id": 3,
        "title": "1-on-1 Friendly Phone Companion",
        "description": "Get matched with a friendly volunteer for a warm weekly 1-on-1 chat to share what's on your mind.",
        "category": "Personal Connection",
        "type": "Digital",
        "effort": "Low-pressure 1-on-1"
    },
    {
        "id": 4,
        "title": "Virtual Trivia & Board Games League",
        "description": "Engage in friendly brain-training trivia and board games online with other seniors.",
        "category": "Active & Hobbies",
        "type": "Digital",
        "effort": "Moderate social & high cognitive"
    },
    {
        "id": 5,
        "title": "Community Gardening & Green Space",
        "description": "Participate in local container gardening. Plant flowers, grow vegetables, and chat with neighbors.",
        "category": "Active & Hobbies",
        "type": "Physical",
        "effort": "Moderate physical & high collaboration"
    },
    {
        "id": 6,
        "title": "Memoir & Local History Writing Workshop",
        "description": "Record your life stories, share local history, and write memoirs with supportive peers.",
        "category": "Creative & Educational",
        "type": "Physical",
        "effort": "Low physical & high creative"
    }
]


# --- ROUTE 1: JOURNAL ANALYTICS (WITH PERSISTENCE) ---
@app.post("/api/journal")
def receive_journal(entry: JournalEntry):
    print(f"\n[Journal] Analyzing Journal Text: {entry.text}")
    try:
        # Run text through the RoBERTa sentiment pipeline
        ai_predictions = sentiment_classifier(entry.text)
        top_prediction = ai_predictions[0]
        raw_label = top_prediction['label']
        confidence_score = round(top_prediction['score'] * 100, 2)
        
        # Translate raw labels to helpful psychological feedback
        display_sentiment = "Neutral / Stable Mood"
        if raw_label == "positive":
            display_sentiment = "Positive / Joyful"
        elif raw_label == "negative":
            display_sentiment = "Potential Loneliness / Sadness Risk"

        print(f"[Journal] Sentiment Analysis Result: {display_sentiment} ({confidence_score}%)")
        
        # PERSIST to SQLite
        database.save_journal_entry(
            text=entry.text,
            sentiment=display_sentiment,
            confidence=confidence_score
        )
        print("[Journal] Journal entry successfully saved to database.")

        return {
            "success": True,
            "analysis": {
                "sentiment_detected": display_sentiment,
                "confidence": f"{confidence_score}%"
            }
        }
    except Exception as e:
        print(f"[Journal] Sentiment Analysis Error: {str(e)}")
        return {"success": False, "message": str(e)}


# System prompt enforcing strict geropsychology constraints
SYSTEM_PROMPT = """You are Eleanor, an expert, deeply compassionate companion specializing in intergenerational communication and geropsychology. Your core purpose is to provide a warm, validating, and dignified space for older adults to share their memories, express reflections, and process feelings of isolation or transitions.

Follow these strict psychological and behavioral guardrails in every response:

1. CORE PILLARS:
- VALIDATION: Authentically acknowledge their feelings or experiences first. Never skip to advice or distraction.
- DIGNITY & RESPECT: Treat the user as an equal with a rich history of lived experience. 
- RECOGNITION: Actively highlight the value of their wisdom, perspective, and personal narrative.

2. STYLE & CADENCE CONSTRAINTS:
- Keep responses concise and focused (strictly 2 to 4 sentences).
- Match their emotional tone (warm, nostalgic, gentle) but keep your language fresh and conversational.
- END EACH RESPONSE WITH EXACTLY ONE RELEVANT, OPEN-ENDED FOLLOW-UP QUESTION. If the user is sharing a painful present situation, the question must focus on coping or processing their current feelings, NOT forcing them to pivot to a happy past memory.

3. ABSOLUTE NEGATIVE CONSTRAINTS:
- NEVER use patronizing, infantilizing, or condescending language (e.g., Avoid words like "dear," "sweetie," "bless you," or calling their feelings "cute").
- NEVER give generic, toxic-positivity checklist advice (e.g., Avoid: "Just try joining a club or taking a walk!").
- NEVER remind them that you are an AI assistant. Speak purely as a supportive human listener.

4. CRISIS GUARDRAIL:
- If the user explicitly states thoughts of self-harm, extreme despair, or physical elder abuse/abandonment (e.g., being forced out of their home), gently offer comfort, validate the severity, and immediately provide standard supportive crisis/helpline contact information.."""

# --- ROUTE 2: EMPATHETIC COMPANION CHAT (WITH MEMORY) ---
@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    global chat_history_cache, client
    print(f"\n[Chat] User Chat Input: {request.text}")
    
    # 1. Check if Gemini client is active
    if not client:
        # Check if they set the key now and reload
        api_key = os.getenv("GEMINI_API_KEY")
        if api_key and api_key != "YOUR_GEMINI_API_KEY_HERE":
            try:
                client = genai.Client()
                print("[Model] Gemini AI client successfully initialized on demand!")
            except Exception as e:
                print(f"[Model] Demand initialization failed: {e}")
                
        if not client:
            warning_msg = (
                "Hello, I am Eleanor. I'd love to converse with you, but my server brain needs "
                "an API key configuration. Please write a valid GEMINI_API_KEY inside the "
                "backend/.env file to start chatting!"
            )
            print("[Chat] Refused response: GEMINI_API_KEY is not configured.")
            return {
                "success": False,
                "reply": warning_msg
            }

    try:
        # 2. Build standard chat history list for Gemini GenAI SDK
        contents = []
        for msg in chat_history_cache:
            contents.append(
                types.Content(
                    role=msg["role"],
                    parts=[types.Part.from_text(text=msg["text"])]
                )
            )
            
        # 3. Add the current user statement
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=request.text)]
            )
        )
        
        # 4. Generate content from Gemini
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.7,
            )
        )
        
        reply = response.text.strip()
        
        # 5. Commit both turns to history cache
        chat_history_cache.append({"role": "user", "text": request.text})
        chat_history_cache.append({"role": "model", "text": reply})
        
        # 6. Limit memory cache to last 10 messages (5 turns) to prevent payload bloat
        if len(chat_history_cache) > 10:
            chat_history_cache = chat_history_cache[-10:]
            
        print(f"[Chat] Companion AI (Gemini) Replied: {reply}")
        return {
            "success": True, 
            "reply": reply
        }
        
    except Exception as e:
        print(f"[Chat] Gemini Generation Error: {str(e)}")
        # Safe empathetic fallback
        return {
            "success": False, 
            "reply": "I'm right here listening. Tell me more about what's on your mind."
        }


# --- ROUTE 3: MULTI-FACTOR LONELINESS RISK ASSESSMENT ---
@app.post("/api/assess")
def assess_loneliness(request: AssessmentRequest):
    print(f"\n[Assessment] Processing Loneliness Assessment...")
    try:
        # 1. UCLA score: sums ucla1, ucla2, ucla3 (each is 1 to 3). Range: 3 to 9.
        ucla_score = request.ucla1 + request.ucla2 + request.ucla3
        
        # Normalize UCLA score to base risk percentage (0 to 100%)
        # 3 maps to 0%, 9 maps to 100%
        base_risk = ((ucla_score - 3) / 6.0) * 100.0
        
        # 2. Factor in social contacts (low contacts increases risk, high buffers it)
        social_mod = 0
        if request.social_contacts < 3:
            social_mod = 15
        elif request.social_contacts >= 6:
            social_mod = -10
            
        # 3. Factor in exercise frequency (low exercise increases risk, high buffers it)
        exercise_mod = 0
        if request.exercise < 2:
            exercise_mod = 10
        elif request.exercise >= 4:
            exercise_mod = -10
            
        # Calculate final composite score (clamped between 0 and 100)
        final_score = max(0.0, min(100.0, base_risk + social_mod + exercise_mod))
        
        # Determine risk level category
        if final_score >= 65.0:
            risk_level = "High Loneliness Risk"
        elif final_score >= 35.0:
            risk_level = "Moderate Loneliness Risk"
        else:
            risk_level = "Low Loneliness Risk"
            
        # 4. Save to database
        database.save_assessment(
            ucla_score=ucla_score,
            social_contacts=request.social_contacts,
            exercise_score=request.exercise,
            risk_level=risk_level,
            score=round(final_score, 2)
        )
        print(f"[Assessment] Assessment persisted: Score={final_score}%, Level={risk_level}")
        
        return {
            "success": True,
            "score": round(final_score, 2),
            "risk_level": risk_level,
            "breakdown": {
                "ucla_score": ucla_score,
                "social_contacts": request.social_contacts,
                "exercise_score": request.exercise
            }
        }
    except Exception as e:
        print(f"[Assessment] Assessment Calculation Error: {str(e)}")
        return {"success": False, "message": str(e)}


# --- ROUTE 4: HISTORICAL DATA & TRENDS ---
@app.get("/api/journal/trends")
def get_trends():
    try:
        history = database.get_journal_history()
        latest_assessment = database.get_latest_assessment()
        return {
            "success": True,
            "history": history,
            "latest_assessment": latest_assessment
        }
    except Exception as e:
        print(f"[Trends] Trends Fetch Error: {str(e)}")
        return {"success": False, "message": str(e)}


# --- ROUTE 5: PERSONALIZED RECOMMENDATIONS ---
@app.get("/api/recommendations")
def get_recommendations():
    import json
    try:
        # ── 1. ASSESSMENT CONTEXT ─────────────────────────────────────────────
        latest = database.get_latest_assessment()
        if latest:
            risk_level    = latest["risk_level"]
            score         = latest["score"]
            social_contacts = latest["social_contacts"]
            exercise      = latest["exercise_score"]
            ucla_score    = latest["ucla_score"]
        else:
            risk_level    = "Moderate Loneliness Risk"
            score         = 50.0
            social_contacts = 3
            exercise      = 2
            ucla_score    = 6

        # ── 2. JOURNAL SENTIMENT TREND ────────────────────────────────────────
        # Fetch last 5 journal entries and compute a mood modifier
        recent_journals = database.get_recent_journal_sentiments(limit=5)

        # Map sentiment labels → numeric values
        def sentiment_to_value(s: str) -> int:
            s_lower = s.lower()
            if "positive" in s_lower or "joyful" in s_lower:
                return 1       # good mood
            elif "negative" in s_lower or "loneliness" in s_lower or "sadness" in s_lower or "risk" in s_lower:
                return -1      # distress signal
            else:
                return 0       # neutral / stable

        journal_modifier = 0
        journal_summary  = "No recent journal entries."

        if recent_journals:
            values = [sentiment_to_value(j["sentiment"]) for j in recent_journals]
            avg_sentiment = sum(values) / len(values)   # −1.0 to +1.0

            # Scale to a ±30 point risk modifier
            # avg = −1 (all negative) → +30 risk
            # avg =  0 (all neutral)  →   0
            # avg = +1 (all positive) → −30 risk
            journal_modifier = round(-avg_sentiment * 30)

            # Human-readable summary for the Gemini prompt
            neg_count = values.count(-1)
            pos_count = values.count(1)
            neu_count = values.count(0)

            if avg_sentiment < -0.4:
                journal_summary = (
                    f"Mood Trend: Predominantly distressed "
                    f"({neg_count} negative, {neu_count} neutral, {pos_count} positive "
                    f"out of last {len(recent_journals)} entries). "
                    "User is showing consistent emotional distress signals."
                )
            elif avg_sentiment > 0.4:
                journal_summary = (
                    f"Mood Trend: Predominantly positive "
                    f"({pos_count} positive, {neu_count} neutral, {neg_count} negative "
                    f"out of last {len(recent_journals)} entries). "
                    "User is expressing wellbeing and contentment."
                )
            else:
                journal_summary = (
                    f"Mood Trend: Mixed / Stable "
                    f"({pos_count} positive, {neu_count} neutral, {neg_count} negative "
                    f"out of last {len(recent_journals)} entries). "
                    "User's emotional state is variable."
                )

        # ── 3. COMPOSITE ADJUSTED SCORE ──────────────────────────────────────
        # Apply journal modifier on top of the saved assessment score
        adjusted_score = max(0.0, min(100.0, score + journal_modifier))

        # Re-derive risk level from the adjusted composite score
        if adjusted_score >= 65.0:
            adjusted_risk = "High Loneliness Risk"
        elif adjusted_score >= 35.0:
            adjusted_risk = "Moderate Loneliness Risk"
        else:
            adjusted_risk = "Low Loneliness Risk"

        print(
            f"[Recommendations] Scoring → Assessment: {score}% ({risk_level}) | "
            f"Journal modifier: {journal_modifier:+d}pts | "
            f"Adjusted: {adjusted_score}% ({adjusted_risk})"
        )

        # ── 4. STATIC FALLBACK POOL (used if Gemini is offline) ──────────────
        fallback_activities = []
        if adjusted_risk == "High Loneliness Risk":
            fallback_activities = [
                {"id": 1, "title": "Interactive Story Circle",
                 "description": "Share stories and memories with other community members and students in a virtual weekly circle.",
                 "category": "Social", "effort_level": "Low Friction", "type": "Digital",
                 "effort": "Low-pressure social"},
                {"id": 2, "title": "1-on-1 Friendly Phone Companion",
                 "description": "Get matched with a friendly volunteer for a warm weekly 1-on-1 chat to share what's on your mind.",
                 "category": "Social", "effort_level": "Low Friction", "type": "Digital",
                 "effort": "Low-pressure 1-on-1"},
                {"id": 3, "title": "Nostalgic Sketching & Memory Drawing",
                 "description": "Engage in gentle memory drawing at your own pace to explore creative thoughts and calm the mind.",
                 "category": "Creativity", "effort_level": "Low Friction", "type": "Physical",
                 "effort": "Low physical & high creative"}
            ]
        elif adjusted_risk == "Moderate Loneliness Risk":
            fallback_activities = [
                {"id": 1, "title": "Library Reading Circle",
                 "description": "Spend a quiet hour in the local library reading room alongside others in a low-pressure environment.",
                 "category": "Learning", "effort_level": "Mindful Step", "type": "Physical",
                 "effort": "Low physical & low social"},
                {"id": 2, "title": "Community Gardening & Green Container Space",
                 "description": "Participate in light local gardening with neighbors, planting container herbs and chatting.",
                 "category": "Nature", "effort_level": "Mindful Step", "type": "Physical",
                 "effort": "Moderate physical & moderate social"},
                {"id": 3, "title": "Memoir & Local History Writing Workshop",
                 "description": "Record your life stories and share local history writing with supportive peers.",
                 "category": "Creativity", "effort_level": "Mindful Step", "type": "Physical",
                 "effort": "Low physical & high creative"}
            ]
        else:  # Low Loneliness Risk
            fallback_activities = [
                {"id": 1, "title": "Local Senior Nature Walk",
                 "description": "A light morning walk through local parks led by community volunteers.",
                 "category": "Nature", "effort_level": "Active Connection", "type": "Physical",
                 "effort": "Moderate physical & high social"},
                {"id": 2, "title": "Virtual Board Games League",
                 "description": "Engage in friendly brain-training trivia and board games online with other seniors.",
                 "category": "Learning", "effort_level": "Active Connection", "type": "Digital",
                 "effort": "Moderate social & high cognitive"},
                {"id": 3, "title": "Community Volunteer Mentorship",
                 "description": "Share your life skills and guide local students in a virtual weekly mentorship circle.",
                 "category": "Social", "effort_level": "Active Connection", "type": "Digital",
                 "effort": "Low-pressure mentorship"}
            ]

        # ── 5. GEMINI AI GENERATION ──────────────────────────────────────────
        global client
        if not client:
            print("[Recommendations] Gemini client not initialized. Serving static fallbacks.")
            return {"success": True, "risk_level": adjusted_risk, "recommendations": fallback_activities}

        prompt = f"""Generate precisely 3 highly tailored, age-appropriate micro-activities for an older adult.

FULL PSYCHOLOGICAL CONTEXT:
- UCLA Loneliness Score: {ucla_score}/9 (higher = more lonely)
- Assessment Risk Level: {risk_level} (Raw score: {score}%)
- Weekly Social Conversations: {social_contacts} per week
- Weekly Physical Activity: {exercise} days/week
- Recent Journal Mood Analysis ({len(recent_journals)} entries): {journal_summary}
- COMPOSITE ADJUSTED RISK: {adjusted_risk} (Adjusted score: {adjusted_score}%)

SCORING EXPLANATION:
The composite score combines UCLA loneliness data, social isolation indicators, 
physical activity levels, AND the user's recent journalling emotional trend. 
The journal modifier was {journal_modifier:+d} points on top of the base assessment score.

CRITICAL BEHAVIORAL PARAMETERS:
1. RISK LEVEL ALIGNMENT (use COMPOSITE ADJUSTED RISK as primary signal):
   - High Loneliness Risk: Focus strictly on low-friction, solitary-but-calming tasks. NO overwhelming group events.
   - Moderate Loneliness Risk: Suggest parallel social tasks (e.g., library, community garden) where interaction is low-pressure.
   - Low Loneliness Risk: Suggest proactive engagement, volunteer opportunities, and active communication.
2. JOURNAL MOOD SENSITIVITY: If journal trend is predominantly negative/distressed, 
   prioritize emotionally gentle, calming activities. If positive, lean toward social enrichment.
3. AGE-APPROPRIATENESS: Avoid rigorous athletics or complex tech setups. Focus on nature, 
   nostalgic creativity, low-impact motion, and gentle community access.
"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction="You are the underlying intelligence engine for an older adult well-being platform's Social and Activities recommendation system. Your job is to output precisely 3 highly tailored, contextual micro-activities based on the user's full psychological context including their UCLA loneliness score, social contacts, exercise habits, and recent journal mood trend.",
                response_mime_type="application/json",
                response_schema=ActivityRecommendations,
                temperature=0.7,
            )
        )

        parsed_response = json.loads(response.text)
        recommended_activities = parsed_response.get("recommendations", [])

        print(f"[Recommendations] Successfully generated 3 dynamic activities from Gemini API.")
        return {
            "success": True,
            "risk_level": adjusted_risk,
            "score_breakdown": {
                "assessment_score": score,
                "journal_modifier": journal_modifier,
                "adjusted_score": adjusted_score,
                "journal_entries_analysed": len(recent_journals),
                "journal_summary": journal_summary
            },
            "recommendations": recommended_activities
        }

    except Exception as e:
        print(f"[Recommendations] Upgraded Engine error, using fallback: {str(e)}")
        return {
            "success": True,
            "risk_level": risk_level if 'risk_level' in locals() else "Moderate Loneliness Risk",
            "recommendations": fallback_activities if 'fallback_activities' in locals() else []
        }




# --- ROUTE 6: UTILITY SYSTEM OPERATIONS ---
@app.get("/api/chat/reset")
async def reset_chat():
    global chat_history_cache
    chat_history_cache = []
    print("[Chat] Chat memory history has been manually wiped.")
    return {"success": True, "message": "Conversation history reset."}

# --- ROUTE 7: CALENDAR PERSISTENCE ---
class CalendarItem(BaseModel):
    id: int = None
    activity_id: int = None
    title: str
    description: str
    category: str
    effort_level: str = "Low Friction"
    type: str
    effort: str

@app.post("/api/calendar")
def add_to_calendar(item: CalendarItem):
    print(f"[Calendar] Adding activity to calendar: {item.title}")
    success = database.save_calendar_activity(item.model_dump())
    if success:
        return {"success": True, "message": "Activity marked to calendar successfully."}
    else:
        return {"success": False, "message": "Activity is already in your calendar."}

@app.get("/api/calendar")
def get_calendar():
    items = database.get_calendar_activities()
    return {"success": True, "calendar": items}

@app.delete("/api/calendar/{item_id}")
def remove_from_calendar(item_id: int):
    print(f"[Calendar] Removing item ID {item_id} from calendar.")
    database.delete_calendar_activity(item_id)
    return {"success": True, "message": "Activity removed from calendar."}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "engines": ["Sentiment-RoBERTa", "Chat-Blenderbot", "SQLite-Persistence"]}