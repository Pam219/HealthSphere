-- ==============================================================================
-- HealthSphere Supabase Database Seed Script
-- Description: Populates lookup tables with initial master dataset for symptoms,
--              hospitals, and reference health categories.
-- ==============================================================================

-- 1. Populate Master Symptoms Lookup Data
INSERT INTO public.symptoms (name, category, description, severity_default)
VALUES 
    ('Fever', 'general', 'Elevated body temperature above normal range (37°C / 98.6°F).', 'moderate'),
    ('Fatigue', 'general', 'Overall feeling of tiredness or lack of energy.', 'mild'),
    ('Chills', 'general', 'Feeling of coldness with involuntary shivering.', 'mild'),
    ('Unexplained Weight Loss', 'general', 'Significant decrease in body weight without dieting or exercise.', 'moderate'),
    ('Night Sweats', 'general', 'Repeated episodes of extreme sweating during sleep.', 'moderate'),
    ('Cough', 'respiratory', 'Sudden expulsion of air from the lungs to clear breathing passages.', 'mild'),
    ('Shortness of Breath', 'respiratory', 'Difficulty breathing or feeling suffocated.', 'severe'),
    ('Sore Throat', 'respiratory', 'Pain, scratchiness, or irritation of the throat.', 'mild'),
    ('Nasal Congestion', 'respiratory', 'Stuffy nose caused by inflamed blood vessels in sinuses.', 'mild'),
    ('Chest Pain', 'cardiovascular', 'Discomfort or pressure in the chest area.', 'severe'),
    ('Palpitations', 'cardiovascular', 'Feelings of a fast-beating, fluttering, or pounding heart.', 'moderate'),
    ('Swelling in Legs', 'cardiovascular', 'Fluid buildup in feet, ankles, or lower legs (edema).', 'moderate'),
    ('Headache', 'neurological', 'Pain arising from the head or upper neck of the body.', 'moderate'),
    ('Dizziness', 'neurological', 'Feeling faint, woozy, weak, or unsteady.', 'moderate'),
    ('Confusion', 'neurological', 'Inability to think as clearly or quickly as usual.', 'severe'),
    ('Numbness or Tingling', 'neurological', 'Loss of sensation or prickling feeling in body parts.', 'moderate'),
    ('Nausea', 'gastrointestinal', 'An urge to vomit or feeling nauseous.', 'mild'),
    ('Vomiting', 'gastrointestinal', 'Involuntary ejection of stomach contents through mouth.', 'moderate'),
    ('Abdominal Pain', 'gastrointestinal', 'Pain occurring between the chest and pelvic regions.', 'moderate'),
    ('Diarrhea', 'gastrointestinal', 'Loose, watery, and more frequent bowel movements.', 'moderate'),
    ('Constipation', 'gastrointestinal', 'Infrequent bowel movements or difficult passage of stools.', 'mild'),
    ('Joint Pain', 'musculoskeletal', 'Discomfort, aches, and soreness in any of the body joints.', 'moderate'),
    ('Muscle Ache', 'musculoskeletal', 'Generalized pain or discomfort in muscles throughout body.', 'mild'),
    ('Back Pain', 'musculoskeletal', 'Physical discomfort anywhere along the spine or back region.', 'moderate'),
    ('Skin Rash', 'dermatological', 'Noticeable change in texture or color of skin.', 'mild'),
    ('Itching', 'dermatological', 'Irritating sensation that creates an urge to scratch.', 'mild'),
    ('Insomnia', 'psychiatric', 'Persistent difficulty falling or staying asleep.', 'mild'),
    ('Anxiety', 'psychiatric', 'Feeling of worry, nervousness, or unease.', 'moderate'),
    ('Frequent Urination', 'general', 'Needing to urinate more often than usual.', 'mild'),
    ('Blurred Vision', 'neurological', 'Lack of sharpness of vision resulting in inability to see fine detail.', 'moderate'),
    ('Loss of Taste', 'ent', 'Partial or total inability to perceive flavors.', 'mild'),
    ('Loss of Smell', 'ent', 'Loss of the sense of smell (anosmia).', 'mild'),
    ('Ear Ache', 'ent', 'Pain inside or around the ear canal.', 'mild'),
    ('Eye Irritation', 'ent', 'Redness, burning, or itching in one or both eyes.', 'mild'),
    ('Tremor', 'neurological', 'Involuntary, rhythmic muscle contraction and movement.', 'moderate')
ON CONFLICT (name) DO UPDATE SET
    category = EXCLUDED.category,
    description = EXCLUDED.description,
    severity_default = EXCLUDED.severity_default;


-- 2. Populate Sample Healthcare Providers & Hospitals
INSERT INTO public.hospitals (name, address, city, state, postal_code, latitude, longitude, phone_number, emergency_services_available, rating)
VALUES
    ('City General Hospital', '100 Medical Center Way', 'Metropolis', 'NY', '10001', 40.712776, -74.005974, '+1-212-555-0100', true, 4.8),
    ('St. Jude Community Health Center', '450 Mercy Drive', 'Metropolis', 'NY', '10002', 40.720000, -74.010000, '+1-212-555-0199', true, 4.5),
    ('Apex Urgent Care & Medical Hub', '789 Grand Avenue', 'Metropolis', 'NY', '10003', 40.730000, -73.990000, '+1-212-555-0250', false, 4.2),
    ('Valley Children and Family Hospital', '321 Care Boulevard', 'Oakland', 'CA', '94601', 37.804363, -122.271111, '+1-510-555-0144', true, 4.9),
    ('Stanford Health Care Regional Center', '500 Pasteur Dr', 'Palo Alto', 'CA', '94304', 37.432500, -122.175000, '+1-650-555-0188', true, 4.9)
ON CONFLICT DO NOTHING;
