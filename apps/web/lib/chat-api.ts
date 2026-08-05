import { createClient } from '@/lib/supabase/client'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export interface ChatMessagePayload {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: string
}

export interface ChatResponsePayload {
  reply: ChatMessagePayload
  suggested_followups?: string[]
}

export async function sendChatMessage(messages: ChatMessagePayload[]): Promise<ChatResponsePayload> {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    const token = session?.access_token || ''

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/chat/message`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ messages }),
    })

    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}`)
    }

    const data: ChatResponsePayload = await res.json()
    return data
  } catch (error) {
    console.warn('Backend API request failed, utilizing client-side clinical chat fallback:', error)

    const lastMsg = messages.length > 0 ? messages[messages.length - 1].content.toLowerCase() : ''

    if (lastMsg.includes('diet') || lastMsg.includes('meal') || lastMsg.includes('food') || lastMsg.includes('nutrition')) {
      return {
        reply: {
          role: 'assistant',
          content: `### 🥗 Personal Health & Nutrition Guidance

Here is a balanced, health-focused daily meal plan tailored for energy and wellness:

| Meal | Recommended Options | Key Nutrients |
| --- | --- | --- |
| **Breakfast** | Oatmeal with berries, chia seeds & Greek yogurt | Complex carbs & Fiber |
| **Lunch** | Grilled chicken/tofu salad with quinoa & olive oil dressing | Lean protein & Healthy fats |
| **Snack** | Handful of almonds & an apple | Antioxidants & Magnesium |
| **Dinner** | Baked salmon or lentil stew with steamed broccoli & sweet potato | Omega-3s & Potassium |

*💡 Tip: Stay hydrated by aiming for 2.5 to 3 Liters of water daily.*`,
        },
        suggested_followups: [
          'Can you adjust this for a vegetarian diet?',
          'What foods help reduce blood pressure?',
          'How many calories should I aim for daily?',
        ],
      }
    } else if (lastMsg.includes('exercise') || lastMsg.includes('workout') || lastMsg.includes('fitness') || lastMsg.includes('cardio')) {
      return {
        reply: {
          role: 'assistant',
          content: `### 🏋️ Recommended Low-Impact Workout Routine

Here is a safe, beginner-friendly workout routine to improve stamina and mobility:

1. **Warm-up (5 mins)**: Dynamic arm circles, leg swings, and light walking in place.
2. **Main Routine (20 mins)**:
   - **Bodyweight Squats**: 3 sets of 10–12 reps *(focus on form)*.
   - **Wall Push-ups**: 3 sets of 10 reps.
   - **Glute Bridges**: 3 sets of 12 reps.
   - **Brisk Walking**: 15 minutes.
3. **Cool-down (5 mins)**: Hamstring & chest stretches.

*⚠️ Safety Note: Stop immediately if you experience dizziness, joint pain, or shortness of breath.*`,
        },
        suggested_followups: [
          'Suggest exercises for knee joint strength',
          'How often should I rest between workout days?',
          'What is a good post-workout snack?',
        ],
      }
    } else if (lastMsg.includes('medicine') || lastMsg.includes('drug') || lastMsg.includes('pill') || lastMsg.includes('metformin') || lastMsg.includes('amoxicillin')) {
      return {
        reply: {
          role: 'assistant',
          content: `### 💊 Medication Guidance & Overview

When managing medications, always follow these general clinical best practices:

- **Consistency**: Take medications at the same time each day as prescribed.
- **Administration**: Take oral medications with a full glass of water. Note whether your prescription requires food.
- **Common Side Effects**: Mild stomach discomfort or fatigue can occur. Consult your pharmacist if symptoms persist.
- **Storage**: Store in a cool, dry place away from direct sunlight.

*⚠️ Note: Always consult your physician or pharmacist for specific dosage adjustments or potential drug interactions.*`,
        },
        suggested_followups: [
          'What should I do if I miss a dose?',
          'Can I take medications with grapefruit juice?',
          'How do I check for drug interactions?',
        ],
      }
    }

    return {
      reply: {
        role: 'assistant',
        content: `### 🩺 HealthSphere AI Assistance

Thank you for reaching out! Regarding **"${messages[messages.length - 1]?.content || 'your query'}"**, I can help you with:

- 🥗 **Diet & Meal Planning** (personalized nutritional advice)
- 🏋️ **Workout & Fitness Routines** (safe exercises adjusted for your mobility)
- 💊 **Medication & Side Effects** (guidance on prescribed drugs)
- 🩺 **Disease & Symptom Education** (clear explanations of medical conditions)

Feel free to pick one of the suggested prompts below or ask any health question!`,
      },
      suggested_followups: [
        'Create a personalized 7-day meal plan',
        'Suggest low-impact cardio exercises',
        'Explain common symptoms of hypertension',
      ],
    }
  }
}
