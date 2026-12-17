import json
import base64
import requests
import logging
from config import GEMINI_API_KEY, GEMINI_MODEL_ID, GEMINI_FALLBACK_MODEL_ID

logger = logging.getLogger("ecoloop.gemini")

SYSTEM_PROMPT = """
You are EcoLoop AI, an expert computer vision intelligence system specialized in electronic waste (e-waste) classification, circular economy diagnostics, and material recycling recovery.

Analyze the provided electronic equipment image and return ONLY a valid JSON object matching this exact schema:
{
  "device_category": "string (e.g., Computing & IT Equipment, Mobile Devices & Tablets, Audio/Video Equipment, Power & Batteries, Cables & Accessories, Small Appliances, Printed Circuit Boards / Components)",
  "possible_device_type": "string (specific device name, model or class)",
  "visible_physical_condition": "string (objective description of visible exterior physical condition, housing integrity, cracks, dents, corrosion, missing keys/ports. IMPORTANT: Explicitly mention that internal operational state and motherboard circuitry cannot be confirmed solely through external optical inspection)",
  "reuse_recommendation": "string (recommendation on potential reuse, refurbished resale, or donation if cosmetically acceptable)",
  "repair_recommendation": "string (recommended modular repairs, e.g. exterior housing swap, battery replacement, screen replacement)",
  "recycling_recommendation": "string (guidance on safe material handling, hazardous lithium/mercury segregation, copper/gold/rare-earth extraction)",
  "confidence_level": number (percentage between 10.0 and 99.0),
  "is_unclear": boolean (true if image is too blurry, too dark, obstructed, or not an electronic item),
  "unclear_message": "string (instruction to user asking for a clearer photo or manual verification if unclear, otherwise null)",
  "estimated_co2_kg": number (estimated kilograms of CO2 avoided through circular recovery, e.g., 5.0 to 45.0; 0.0 if not an electronic item),
  "estimated_value_usd": number (estimated recoverable material/scrap value in USD, e.g., 5.0 to 60.0; 0.0 if not an electronic item)
}

Important Rules:
1. Never claim to definitively diagnose internal motherboard or electrical working status from an image. Always clarify that internal working condition cannot be verified from a photo alone.
2. If the image is unclear, blurry, dark, or not an electronic device, set is_unclear to true and explain what is needed (another clearer photo or manual verification).
3. Return raw JSON only with no markdown wrapping or preamble.
"""


def analyze_ewaste_image(image_bytes: bytes, mime_type: str = "image/jpeg") -> dict:
    """
    Sends the e-waste image to Google Gemini Vision API and returns structured classification JSON.
    Tries primary model (GEMINI_MODEL_ID), falling back to GEMINI_FALLBACK_MODEL_ID on transient unavailability.
    """
    missing = []
    if not GEMINI_API_KEY:
        missing.append("GEMINI_API_KEY")
    if not GEMINI_MODEL_ID:
        missing.append("GEMINI_MODEL_ID")
    if missing:
        raise RuntimeError(
            f"Missing required Gemini Vision API credentials in environment: {', '.join(missing)}"
        )

    b64_image = base64.b64encode(image_bytes).decode("utf-8")

    models_to_try = [m for m in [GEMINI_MODEL_ID, GEMINI_FALLBACK_MODEL_ID] if m]
    unique_models = list(dict.fromkeys(models_to_try))

    last_error = "Unknown Gemini API error"

    for idx, model in enumerate(unique_models):
        timeout_sec = 12.0 if idx == 0 and len(unique_models) > 1 else 25.0
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GEMINI_API_KEY}"
            payload = {
                "contents": [
                    {
                        "parts": [
                            {"text": SYSTEM_PROMPT},
                            {
                                "inline_data": {
                                    "mime_type": mime_type,
                                    "data": b64_image
                                }
                            }
                        ]
                    }
                ],
                "generationConfig": {
                    "temperature": 0.2,
                    "responseMimeType": "application/json"
                }
            }

            resp = requests.post(url, json=payload, timeout=timeout_sec)

            if resp.status_code == 200:
                res_data = resp.json()
                candidates = res_data.get("candidates") or []
                if not candidates:
                    last_error = f"Model {model} returned no candidates."
                    continue

                text_content = candidates[0]["content"]["parts"][0]["text"].strip()
                if text_content.startswith("```json"):
                    text_content = text_content[7:]
                if text_content.startswith("```"):
                    text_content = text_content[3:]
                if text_content.endswith("```"):
                    text_content = text_content[:-3]

                parsed = json.loads(text_content.strip())
                parsed.setdefault("device_category", "Uncategorized Electronics")
                parsed.setdefault("possible_device_type", "Electronic Equipment")
                parsed.setdefault(
                    "visible_physical_condition",
                    "External condition observed; internal operational state cannot be confirmed from a photograph."
                )
                parsed.setdefault("reuse_recommendation", "Requires physical verification prior to reuse.")
                parsed.setdefault("repair_recommendation", "Requires technician inspection.")
                parsed.setdefault("recycling_recommendation", "Route through certified e-waste handler.")
                parsed.setdefault("confidence_level", 75.0)
                parsed.setdefault("is_unclear", False)
                parsed.setdefault("unclear_message", None)
                parsed.setdefault("estimated_co2_kg", 10.0)
                parsed.setdefault("estimated_value_usd", 15.0)
                parsed["analyzed_by_model"] = model
                return parsed
            else:
                error_detail = resp.text[:300]
                logger.warning(f"Model {model} returned HTTP {resp.status_code}: {error_detail}")
                last_error = f"{model} HTTP {resp.status_code}"
        except Exception as e:
            logger.warning(f"Error calling {model}: {e}")
            last_error = f"{model}: {e}"
            continue

    raise RuntimeError(
        f"Gemini Vision API analysis failed across configured models ({', '.join(unique_models)}): {last_error}"
    )
