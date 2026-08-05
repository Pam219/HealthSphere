import os
from typing import List, Tuple
from app.schemas.chat import ChatMessage, ChatResponse
from app.config import settings

SYSTEM_HEALTH_PROMPT = """You are the HealthSphere AI Companion — an empathetic, knowledgeable, and reliable clinical assistant and wellness coach.

YOUR CAPABILITIES & RESPONSES:
1. 🥗 DIET & NUTRITION: When asked for diet or meal plans, generate a clear, structured table or bulleted daily plan (Breakfast, Lunch, Dinner, Snacks) highlighting nutritional goals, calorie targets, and dietary considerations.
2. 🏋️ EXERCISE & FITNESS: When asked for workouts, provide structured, safe routines specifying exercises, sets/reps, duration, warm-ups, and safety precautions.
3. 🩺 DISEASE & SYMPTOMS: Explain medical conditions, causes, symptoms, and self-care steps in clear, accessible terms. Use markdown tables, bold highlights, and bullet points.
4. 💊 MEDICATIONS: Provide concise explanations of medication purpose, standard dosage guidance, common side effects, and precautions.
5. 🛡️ SAFETY & EMERGENCY REDIRECTION: If the user mentions acute emergency symptoms (e.g. severe chest pain, FAST stroke signs, breathing cessation), immediately lead with a prominent emergency alert recommending calling emergency medical services (911 / 112).

FORMATTING GUIDELINES:
- Always format your answers cleanly using Markdown (use bold text, bulleted lists, and markdown tables where appropriate).
- Be supportive, clear, and reassuring.
- Include a brief medical disclaimer at the end when answering diagnostic or medication questions.
"""

def generate_fallback_chat_reply(last_user_message: str) -> Tuple[str, List[str]]:
    """Generates intelligent client/server fallback responses when LLM API keys are unavailable."""
    text = last_user_message.lower()
    
    if any(k in text for k in ["diet", "meal", "food", "nutrition", "calories"]):
        reply_content = """### 🥗 Personal Health & Nutrition Guidance

Here is a balanced, health-focused daily meal plan tailored for energy and wellness:

| Meal | Recommended Options | Key Nutrients |
| --- | --- | --- |
| **Breakfast** | Oatmeal with berries, chia seeds & Greek yogurt | Complex carbs & Fiber |
| **Lunch** | Grilled chicken/tofu salad with quinoa & olive oil dressing | Lean protein & Healthy fats |
| **Snack** | Handful of almonds & an apple | Antioxidants & Magnesium |
| **Dinner** | Baked salmon or lentil stew with steamed broccoli & sweet potato | Omega-3s & Potassium |

*💡 Tip: Stay hydrated by aiming for 2.5 to 3 Liters of water daily.*"""
        followups = [
            "Can you adjust this for a vegetarian diet?",
            "What foods help reduce blood pressure?",
            "How many calories should I aim for daily?"
        ]
        return reply_content, followups
        
    elif any(k in text for k in ["exercise", "workout", "fitness", "cardio", "gym", "train"]):
        reply_content = """### 🏋️ Recommended Low-Impact Routine

Here is a safe, beginner-friendly workout routine to improve stamina and strength:

1. **Warm-up (5 mins)**: Dynamic arm circles, leg swings, and light walking in place.
2. **Main Routine (20 mins)**:
   - **Bodyweight Squats**: 3 sets of 10–12 reps *(focus on form)*.
   - **Wall Push-ups**: 3 sets of 10 reps.
   - **Glute Bridges**: 3 sets of 12 reps.
   - **Brisk Walking**: 15 minutes.
3. **Cool-down (5 mins)**: Hamstring & chest stretches.

*⚠️ Safety Note: Stop immediately if you experience dizziness, joint pain, or shortness of breath.*"""
        followups = [
            "Suggest exercises for knee joint strength",
            "How often should I rest between workout days?",
            "What is a good post-workout snack?"
        ]
        return reply_content, followups
        
    elif any(k in text for k in ["medicine", "medication", "pill", "drug", "metformin", "amoxicillin"]):
        reply_content = """### 💊 Medication Guidance & Overview

When managing medications, always follow these general clinical best practices:

- **Consistency**: Take medications at the same time each day as prescribed.
- **Administration**: Take oral medications with a full glass of water. Note whether your prescription requires food.
- **Common Side Effects**: Mild stomach discomfort or fatigue can occur. Consult your pharmacist if symptoms persist.
- **Storage**: Store in a cool, dry place away from direct sunlight.

*⚠️ Note: Always consult your physician or pharmacist for specific dosage adjustments or potential drug interactions.*"""
        followups = [
            "What should I do if I miss a dose?",
            "Can I take medications with grapefruit juice?",
            "How do I check for drug interactions?"
        ]
        return reply_content, followups

    elif any(k in text for k in ["chest pain", "shortness of breath", "stroke", "fainting"]):
        reply_content = """### 🔴 CRITICAL MEDICAL ALERT

Your message mentions potential emergency symptoms. **Please seek immediate emergency medical care.**

- **Call Emergency Services (911 / 112)** or proceed to the nearest emergency department right away.
- Do not attempt to drive yourself.
- Stay calm and rest in a comfortable position while help arrives."""
        followups = ["Where is the nearest emergency room?"]
        return reply_content, followups

    else:
        reply_content = f"""Thank you for reaching out to HealthSphere AI. 

Regarding **"{last_user_message}"**, I recommend keeping track of your daily vitals, maintaining consistent sleep hygiene, and consulting a healthcare professional for personalized clinical evaluation.

Is there a specific topic you would like to explore today?
- 🥗 **Diet & Meal Planning**
- 🏋️ **Workout & Fitness Routines**
- 💊 **Medication & Side Effects**
- 🩺 **Symptom & Disease Explanations**"""
        followups = [
            "Create a personalized meal plan for me",
            "Suggest low-impact exercises I can try",
            "Explain common symptoms of hypertension"
        ]
        return reply_content, followups

def generate_chat_response(messages: List[ChatMessage], patient_context_str: str = "") -> ChatResponse:
    """Invokes LLM agent or fallback system to process multi-turn health conversation."""
    if not messages:
        return ChatResponse(
            reply=ChatMessage(role="assistant", content="Hello! I am your HealthSphere AI Companion. How can I assist with your health today?"),
            suggested_followups=["Plan a diet for me", "Suggest exercises to try", "Explain common cold remedies"]
        )
        
    last_user_msg = messages[-1].content
    
    # Try Gemini LLM if API key is present
    gemini_key = os.getenv("GEMINI_API_KEY") or getattr(settings, "GEMINI_API_KEY", None)
    
    if gemini_key:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
            
            llm = ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                google_api_key=gemini_key,
                temperature=0.4
            )
            
            sys_msg_text = SYSTEM_HEALTH_PROMPT
            if patient_context_str:
                sys_msg_text += f"\n\nPATIENT CLINICAL CONTEXT:\n{patient_context_str}"
                
            langchain_messages = [SystemMessage(content=sys_msg_text)]
            for m in messages:
                if m.role == "user":
                    langchain_messages.append(HumanMessage(content=m.content))
                elif m.role == "assistant":
                    langchain_messages.append(AIMessage(content=m.content))
                    
            res = llm.invoke(langchain_messages)
            reply_text = res.content
            
            # Generate default follow-up options
            followups = [
                "Can you elaborate further?",
                "What precautions should I take?",
                "Show me a sample daily routine for this"
            ]
            
            return ChatResponse(
                reply=ChatMessage(role="assistant", content=reply_text),
                suggested_followups=followups
            )
        except Exception as e:
            print(f"Gemini LLM call in chat_agent failed, falling back to clinical rule engine: {e}")
            
    # Fallback clinical engine
    reply_text, followups = generate_fallback_chat_reply(last_user_msg)
    return ChatResponse(
        reply=ChatMessage(role="assistant", content=reply_text),
        suggested_followups=followups
    )
