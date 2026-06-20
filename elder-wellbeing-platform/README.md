# Elder Well-being Platform: Empathetic AI Companion & Recommendation System

An advanced, double-engine support platform designed to combat social isolation, evaluate loneliness metrics, and recommend personalized activities for older adults using a combination of clinical frameworks and state-of-the-art Generative AI.

---

## 1. Problem Statement
Social isolation and loneliness among older adults are growing global public health challenges, associated with increased risks of cognitive decline, depression, cardiovascular issues, and diminished quality of life. Traditional interventions often rely on static questionnaires or complex, high-friction technology that alienates seniors. 

There is a critical lack of solutions that:
- Continually monitor real-time emotional trends through low-pressure daily interactions (like diary logging).
- Map clinical assessments (like the UCLA Loneliness Scale) to custom, low-stress, age-appropriate micro-activities.
- Deliver conversational support using deeply validating psychological guardrails rather than generic chatbots.

---

## 2. Project Objectives
- **Empathetic Companion Support**: Create a warm, conversational space (Eleanor) specializing in geropsychology to validate users, matching nostalgia and emotional cadence.
- **Scientific Sentiment Mapping**: Leverage context-aware NLP models to classify emotional wellness trends dynamically based on natural daily journaling.
- **Adaptive Recommendations**: Construct a composite scoring system combining clinical UCLA test metrics, social habits, exercise frequency, and journaling trends to recommend custom low-friction activities.
- **Scheduled Habit Tracking**: Provide an intuitive, persistent digital calendar to let users easily commit to activities at their own pace.

---

## 3. Tech Stack
The platform uses a decoupled client-server architecture built on modern, lightweight frameworks:

* **React Frontend**:
  - React 19 / Vite (Hot Module Replacement)
  - Styling: Modern Tailwind CSS (v4) with glassmorphism, fluid micro-animations, and warm responsive layouts
  - Icons & Fonts: Outfit (headings) & Inter (body text), standard emojis for accessibility

* **FastAPI Backend**:
  - Python / FastAPI (high-performance asynchronous API framework)
  - Sentiment Analysis Engine: Hugging Face Pipeline using `cardiffnlp/twitter-roberta-base-sentiment-latest` (Twitter-RoBERTa for context-rich sentiment analysis)
  - Generative AI: Google GenAI SDK (`gemini-2.5-flash`) for structural conversational support and activity generation
  - Database: SQLite3 (Local file-based persistence for chat caches, assessments, journal entries, and scheduled calendar tasks)

---

## 4. Novelty & Key Innovations
1. **Double-Engine Scoring**: Instead of relying solely on a fixed static survey, the recommendation engine calculates a **dynamic composite score** by combining the **UCLA Loneliness Assessment** with a **real-time Journal Mood Modifier (up to ±30 points)**. This ensures daily emotional changes actively influence recommendations.
2. **Clinical-to-Practical Mapping**: The recommendation prompt enforces strict psychological constraints:
   - **High Loneliness Risk** (Score $\ge$ 65%): Filters out intimidating group/public spaces. Suggests low-friction, sensory, or solitary-but-outdoor tasks.
   - **Moderate Loneliness Risk** (35%–64%): Focuses on parallel social environments (e.g., library reading rooms, community gardens) with optional interaction.
   - **Low Loneliness Risk** ($<$ 35%): Directs users to active communication, volunteer opportunities, and mentorship.
3. **Structured Pydantic Enforcement**: Using the `google-genai` SDK's `response_schema`, the LLM output is constrained to a strict `ActivityRecommendations` JSON object, ensuring formatting stability and zero invalid fields.
4. **Resilient Safe Fallbacks**: If the internet disconnects, API limits are hit, or keys are missing, the system gracefully degrades to a locally computed, risk-aligned static activity pool.

---

## 5. Methodology (How it Works)
1. **Checking In**: The user expresses their mood through the **Empathetic Chat Companion** (Eleanor) or by writing a entry in their **Daily Journal**.
2. **Sentiment Analysis**: The backend processes journal text using the local **RoBERTa sentiment classifier**. The mood is stored in the database.
3. **Loneliness Assessment**: The user completes a 3-question UCLA loneliness check-in. The backend calculates a baseline risk percentage, adjusting it based on weekly social contact counts and exercise frequency.
4. **Recommendation Adjustment**: When recommendations are requested, the pipeline fetches the latest assessment baseline and applies a **weight modifier** based on the average sentiment of the last 5 journal entries. 
5. **AI Generation / Local Fallback**: The backend sends this adjusted context to **Gemini 2.5 Flash** to generate 3 age-appropriate activities, validated against a strict JSON schema. If offline, a risk-aligned local fallback pool is served.
6. **Habit Building**: The user clicks **"Mark Interest"** on their dashboard, which persists the selected activity directly into their **Personal Calendar** database for future tracking.

---

## 6. System Pipeline Flowchart

```mermaid
flowchart TD
    A([User Input: Journal or UCLA Assessment]) --> B[Database Storage]
    
    subgraph Analysis_Engine["Backend Processing Pipeline"]
        B --> C[RoBERTa Sentiment Classifier]
        C --> D[Compute Mood Trend: last 5 entries]
        
        B --> E[UCLA Baseline Score Calculation]
        E --> F[Apply Social & Exercise Penalties/Bonuses]
        
        D & F --> G[Compute Composite Adjusted Score: 0-100%]
        G --> H{Assess Adjusted Risk Level}
        H -->|High Risk| I[Rule: Gentle, Solitary sensory tasks]
        H -->|Moderate Risk| J[Rule: Parallel low-pressure social spaces]
        H -->|Low Risk| K[Rule: Proactive engagement & volunteerism]
    end
    
    I & J & K --> L{Gemini API Client Online?}
    
    L -->|Yes| M[Gemini 2.5 Flash + Pydantic Response Schema]
    L -->|No / Error| N[Local Static Activity Fallback Pool]
    
    M & N --> O[JSON Payload: 3 Structured Activities]
    O --> P[React Frontend Card Renderer]
    P --> Q([User Dashboard])
    Q -->|Mark Interest| R[(Persist to Calendar SQLite Table)]
```

---

## 7. Conclusion
The Elder Well-being Platform proves that technology can be made accessible and emotionally supportive for older adults. By blending clinical psychological models (UCLA Loneliness Scale) with advanced generative AI (Gemini) and real-time sentiment mapping (RoBERTa), the platform offers a personalized, non-intrusive safety net. Features like the persistent scheduled calendar help users transition from digital prompts to real-world habits, effectively bridging the gap between clinical evaluation and daily wellness.
