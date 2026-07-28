# HealthSphere Database Architecture & Schema Specification

This document provides a comprehensive technical reference for all PostgreSQL database tables, relationships, column types, constraints, indexes, Row-Level Security (RLS) policies, and storage configurations used by the **HealthSphere Backend** service powered by **Supabase PostgreSQL**.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1 profile link"
    profiles ||--|| health_profiles : "1:1 baseline physical health"
    profiles ||--o{ emergency_contacts : "1:N emergency contacts"
    profiles ||--o{ allergies : "1:N user allergies"
    profiles ||--o{ chronic_conditions : "1:N long-term conditions"
    profiles ||--o{ family_history : "1:N hereditary history"
    profiles ||--|| lifestyle : "1:1 habits profile"
    profiles ||--o{ vital_logs : "1:N time-series physiological vitals"
    profiles ||--o{ symptom_logs : "1:N user symptom occurrences"
    symptoms ||--o{ symptom_logs : "1:N master lookup"
    profiles ||--o{ disease_predictions : "1:N ML prediction records"
    disease_predictions ||--o{ prediction_symptoms : "1:N feature weights & SHAP"
    symptoms ||--o{ prediction_symptoms : "0:N symptom mapping"
    profiles ||--o{ medications : "1:N user prescriptions"
    medications ||--o{ medication_reminders : "1:N daily schedules"
    medications ||--o{ medication_logs : "1:N intake adherence logs"
    profiles ||--o{ medical_records : "1:N document metadata"
    medical_records ||--o{ lab_reports : "1:N lab test measurements"
    profiles ||--o{ vaccinations : "1:N immunizations"
    hospitals ||--o{ appointments : "1:N hospital visits"
    profiles ||--o{ appointments : "1:N booked visits"
    profiles ||--o{ conversations : "1:N AI chat sessions"
    conversations ||--o{ messages : "1:N assistant/user messages"
    profiles ||--o{ notifications : "1:N reminders & alerts"
```

---

## 2. Table Schemas & Data Models

### Phase 2: User Module

#### `public.profiles`
Stores core user account profile details linked 1:1 with Supabase Auth.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK, FK) | `UUID` | Primary Key, `REFERENCES auth.users(id) ON DELETE CASCADE` | Unique user identity matching Supabase Auth. |
| `full_name` | `TEXT` | `NOT NULL` | Full name of the user. |
| `date_of_birth` | `DATE` | `NULL` | User's date of birth. |
| `gender` | `TEXT` | `CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say'))` | Gender identity. |
| `phone_number` | `TEXT` | `NULL` | Primary phone contact number. |
| `avatar_url` | `TEXT` | `NULL` | Profile picture image URL (Supabase Storage). |
| `bio` | `TEXT` | `NULL` | Optional user bio/description. |
| `timezone` | `TEXT` | `DEFAULT 'UTC'` | Preferred timezone identifier. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_profiles_created_at (created_at)`
- **Triggers**: `set_profiles_updated_at` (`BEFORE UPDATE`)
- **RLS**: Enabled (`auth.uid() = id` for SELECT, INSERT, UPDATE, DELETE).

---

#### `public.health_profiles`
Stores baseline physical characteristics and health parameters.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Unique health profile record identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE` | Foreign key referencing `profiles.id`. |
| `blood_group` | `TEXT` | `CHECK IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown') DEFAULT 'unknown'` | ABO/Rh blood group type. |
| `height_cm` | `NUMERIC(5,2)`| `CHECK (height_cm > 0 AND height_cm < 300)` | Height in centimeters. |
| `weight_kg` | `NUMERIC(5,2)`| `CHECK (weight_kg > 0 AND weight_kg < 500)` | Weight in kilograms. |
| `bmi` | `NUMERIC(4,1)`| `CHECK (bmi > 0 AND bmi < 100)` | Body Mass Index value. |
| `activity_level`| `TEXT` | `CHECK IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active') DEFAULT 'sedentary'` | Weekly physical activity level. |
| `diet_type` | `TEXT` | `CHECK IN ('omnivore', 'vegetarian', 'vegan', 'keto', 'paleo', 'mediterranean', 'other') DEFAULT 'omnivore'` | Primary dietary pattern. |
| `smoker` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Smoking status indicator. |
| `alcohol_consumption`|`TEXT`| `CHECK IN ('never', 'occasional', 'moderate', 'heavy') DEFAULT 'never'` | Frequency of alcohol consumption. |
| `organ_donor` | `BOOLEAN` | `DEFAULT FALSE` | Organ donor status indicator. |
| `medical_notes`| `TEXT` | `NULL` | General baseline medical notes. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_health_profiles_user_id (user_id)`
- **Triggers**: `set_health_profiles_updated_at` (`BEFORE UPDATE`)
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.emergency_contacts`
Stores emergency contact personnel for quick medical access.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Emergency contact identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `contact_name` | `TEXT` | `NOT NULL` | Name of emergency contact. |
| `relationship` | `TEXT` | `NOT NULL` | Relation to user (e.g. Spouse, Parent). |
| `phone_number` | `TEXT` | `NOT NULL` | Primary phone number. |
| `alternate_phone`|`TEXT` | `NULL` | Secondary phone number. |
| `email` | `TEXT` | `NULL` | Contact email address. |
| `is_primary` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Flag for primary emergency contact. |
| `notes` | `TEXT` | `NULL` | Special contact instructions. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_emergency_contacts_user_id`, `idx_emergency_contacts_primary (user_id, is_primary)`
- **Triggers**: `set_emergency_contacts_updated_at` (`BEFORE UPDATE`)
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 3: Personal Health Module

#### `public.allergies`
Tracks food, drug, environmental, and animal allergies.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Allergy record identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `allergen_name` | `TEXT` | `NOT NULL` | Name of allergen (e.g., Penicillin, Peanuts). |
| `allergen_type` | `TEXT` | `CHECK IN ('food', 'medication', 'environment', 'insect', 'pet', 'other') DEFAULT 'other'` | Category of allergen. |
| `severity` | `TEXT` | `CHECK IN ('mild', 'moderate', 'severe', 'life_threatening') DEFAULT 'mild'` | Severity of allergic reaction. |
| `reaction` | `TEXT` | `NULL` | Physical symptoms experienced. |
| `diagnosed_at` | `DATE` | `NULL` | Date allergy was diagnosed. |
| `notes` | `TEXT` | `NULL` | Additional clinical notes. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_allergies_user_id`, `idx_allergies_allergen_name`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.chronic_conditions`
Tracks user long-term medical conditions.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Condition record identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `condition_name` | `TEXT` | `NOT NULL` | Condition name (e.g. Type 2 Diabetes, Asthma). |
| `diagnosis_date` | `DATE` | `NULL` | Date of diagnosis. |
| `severity` | `TEXT` | `CHECK IN ('mild', 'moderate', 'severe') DEFAULT 'moderate'` | Severity level. |
| `status` | `TEXT` | `CHECK IN ('active', 'remission', 'resolved', 'controlled') DEFAULT 'active'` | Current clinical status. |
| `managing_doctor`| `TEXT` | `NULL` | Physician overseeing condition. |
| `notes` | `TEXT` | `NULL` | Treatment plan or notes. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_chronic_conditions_user_id`, `idx_chronic_conditions_status`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.family_history`
Stores genetic and family medical condition history.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Family history identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `relative_relation`|`TEXT`| `CHECK IN ('father', 'mother', 'brother', 'sister', 'grandfather_maternal', 'grandmother_maternal', 'grandfather_paternal', 'grandmother_paternal', 'uncle', 'aunt', 'other')` | Family relationship. |
| `condition_name` | `TEXT` | `NOT NULL` | Hereditary condition name. |
| `age_at_diagnosis`| `INT` | `CHECK (age_at_diagnosis >= 0 AND age_at_diagnosis <= 120)` | Age when relative was diagnosed. |
| `is_deceased` | `BOOLEAN` | `DEFAULT FALSE` | Deceased status of relative. |
| `cause_of_death` | `TEXT` | `NULL` | Cause of death if applicable. |
| `notes` | `TEXT` | `NULL` | Additional context. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_family_history_user_id`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.lifestyle`
Tracks daily lifestyle metrics including sleep, stress, and habits.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Lifestyle record identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `sleep_hours_per_day`|`NUMERIC(3,1)`| `CHECK (sleep_hours_per_day >= 0 AND sleep_hours_per_day <= 24)` | Average daily sleep hours. |
| `exercise_frequency_per_week`|`INT`| `CHECK (exercise_frequency_per_week >= 0 AND exercise_frequency_per_week <= 21)` | Weekly workout sessions. |
| `smoking_status` | `TEXT` | `CHECK IN ('never', 'former', 'current_light', 'current_heavy') DEFAULT 'never'` | Detailed smoking history. |
| `alcohol_frequency`| `TEXT` | `CHECK IN ('never', 'rarely', 'weekly', 'daily') DEFAULT 'never'` | Frequency of drinking. |
| `stress_level` | `TEXT` | `CHECK IN ('low', 'moderate', 'high', 'extreme') DEFAULT 'moderate'` | Self-reported stress level. |
| `diet_type` | `TEXT` | `CHECK IN ('omnivore', 'vegetarian', 'vegan', 'keto', 'paleo', 'mediterranean', 'other') DEFAULT 'omnivore'` | Diet classification. |
| `water_intake_liters`|`NUMERIC(3,1)`| `CHECK (water_intake_liters >= 0 AND water_intake_liters <= 15)` | Daily water intake in liters. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_lifestyle_user_id`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.vital_logs`
Time-series logging for physiological vitals and biometric parameters.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Vital entry identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `systolic_bp` | `INT` | `CHECK (systolic_bp >= 40 AND systolic_bp <= 300)` | Systolic Blood Pressure (mmHg). |
| `diastolic_bp` | `INT` | `CHECK (diastolic_bp >= 20 AND diastolic_bp <= 200)` | Diastolic Blood Pressure (mmHg). |
| `heart_rate` | `INT` | `CHECK (heart_rate >= 30 AND heart_rate <= 250)` | Heart Rate (BPM). |
| `blood_sugar_mg_dl`|`NUMERIC(5,1)`| `CHECK (blood_sugar_mg_dl >= 20 AND blood_sugar_mg_dl <= 1000)` | Blood Glucose level (mg/dL). |
| `temperature_c` | `NUMERIC(4,1)`| `CHECK (temperature_c >= 30.0 AND temperature_c <= 45.0)` | Body Temperature (°C). |
| `oxygen_saturation_pct`|`NUMERIC(4,1)`| `CHECK (oxygen_saturation_pct >= 50.0 AND oxygen_saturation_pct <= 100.0)` | Blood Oxygen SpO2 (%). |
| `weight_kg` | `NUMERIC(5,2)`| `CHECK (weight_kg > 0 AND weight_kg < 500)` | Body weight (kg). |
| `bmi` | `NUMERIC(4,1)`| `CHECK (bmi > 0 AND bmi < 100)` | Calculated Body Mass Index. |
| `logged_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Vital measurement timestamp. |
| `notes` | `TEXT` | `NULL` | Context notes (e.g. post-exercise). |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |

- **Indexes**: `idx_vital_logs_user_id`, `idx_vital_logs_user_logged_at (user_id, logged_at DESC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 4: Symptom Module

#### `public.symptoms` (Master Lookup)
Normalised master lookup table containing standardized symptom definitions.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Master symptom identifier. |
| `name` | `TEXT` | `NOT NULL UNIQUE` | Unique standardized symptom name. |
| `category` | `TEXT` | `CHECK IN ('general', 'respiratory', 'cardiovascular', 'gastrointestinal', 'neurological', 'musculoskeletal', 'dermatological', 'psychiatric', 'ent', 'other') DEFAULT 'general'` | Anatomical/clinical category. |
| `description` | `TEXT` | `NULL` | Medical description of symptom. |
| `severity_default`|`TEXT` | `CHECK IN ('mild', 'moderate', 'severe') DEFAULT 'mild'` | Baseline default severity rating. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |

- **Indexes**: `idx_symptoms_name`, `idx_symptoms_category`, `idx_symptoms_name_trgm (GIN Trigram)`
- **RLS**: Read-only public access (`SELECT true`).

---

#### `public.symptom_logs`
Historical log of user-submitted symptom episodes.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Symptom log entry identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `symptom_id` (FK)|`UUID` | `NOT NULL REFERENCES symptoms(id) ON DELETE RESTRICT` | FK to master lookup table. |
| `severity` | `TEXT` | `CHECK IN ('mild', 'moderate', 'severe', 'extreme') DEFAULT 'moderate'` | Reported episode severity. |
| `duration_days` | `INT` | `CHECK (duration_days >= 0) DEFAULT 1` | Duration of symptom in days. |
| `body_part` | `TEXT` | `NULL` | Specific location affected. |
| `notes` | `TEXT` | `NULL` | User description of episode. |
| `logged_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Occurrence timestamp. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |

- **Indexes**: `idx_symptom_logs_user_id`, `idx_symptom_logs_symptom_id`, `idx_symptom_logs_user_logged (user_id, logged_at DESC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 5: Disease Prediction Module

#### `public.disease_predictions`
Stores ML model inference outputs, confidence metrics, and SHAP explainability summaries.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Prediction session identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `predicted_disease`|`TEXT`| `NOT NULL` | Primary predicted disease name. |
| `confidence_score`|`NUMERIC(5,4)`| `NOT NULL CHECK (confidence_score >= 0.0000 AND confidence_score <= 1.0000)` | Prediction probability (0.0 to 1.0). |
| `severity_level` | `TEXT` | `CHECK IN ('low', 'moderate', 'high', 'critical') DEFAULT 'moderate'` | Computed severity classification. |
| `model_version` | `TEXT` | `NOT NULL DEFAULT 'v1.0.0'` | Version of ML model used. |
| `shap_explanation`|`JSONB` | `DEFAULT '{}'::jsonb` | SHAP feature importance payload. |
| `llm_explanation` |`TEXT` | `NULL` | Natural language LLM explanation. |
| `recommendations` |`TEXT` | `NULL` | Educational advice & next steps. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Prediction run timestamp. |

- **Indexes**: `idx_disease_predictions_user_id`, `idx_disease_predictions_user_created (user_id, created_at DESC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.prediction_symptoms`
Junction table storing feature contribution scores for each symptom in a prediction.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Junction record identifier. |
| `prediction_id`(FK)|`UUID` | `NOT NULL REFERENCES disease_predictions(id) ON DELETE CASCADE` | Parent prediction record. |
| `symptom_id` (FK)|`UUID` | `REFERENCES symptoms(id) ON DELETE SET NULL` | Master symptom reference. |
| `symptom_name` | `TEXT` | `NOT NULL` | Symptom name snapshot. |
| `impact_score` | `NUMERIC(5,4)`| `CHECK (impact_score >= 0.0000 AND impact_score <= 1.0000)` | SHAP feature weight contribution. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Timestamp created. |

- **Indexes**: `idx_prediction_symptoms_prediction_id`, `idx_prediction_symptoms_symptom_id`
- **RLS**: Enabled (Verified via `EXISTS` check on parent `disease_predictions.user_id = auth.uid()`).

---

### Phase 6: Medication Module

#### `public.medications`
Tracks prescribed and over-the-counter medications.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Medication identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `name` | `TEXT` | `NOT NULL` | Medication brand/generic name. |
| `dosage` | `TEXT` | `NOT NULL` | Strength dosage (e.g. 500mg). |
| `form` | `TEXT` | `CHECK IN ('tablet', 'capsule', 'liquid', 'injection', 'inhaler', 'topical', 'patch', 'drops', 'other') DEFAULT 'tablet'` | Form factor of drug. |
| `frequency` | `TEXT` | `NOT NULL` | Frequency (e.g. Twice daily). |
| `start_date` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Prescription start date. |
| `end_date` | `DATE` | `NULL` | Prescription end date. |
| `prescribing_doctor`|`TEXT`| `NULL` | Doctor who prescribed drug. |
| `status` | `TEXT` | `CHECK IN ('active', 'discontinued', 'completed') DEFAULT 'active'` | Current status of prescription. |
| `instructions` | `TEXT` | `NULL` | Administration instructions. |
| `notes` | `TEXT` | `NULL` | Additional notes. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_medications_user_id`, `idx_medications_status`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.medication_reminders`
Schedules notification reminders for active user medications.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Reminder schedule identifier. |
| `medication_id`(FK)|`UUID` | `NOT NULL REFERENCES medications(id) ON DELETE CASCADE` | Parent medication ID. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `reminder_time` | `TIME` | `NOT NULL` | Time of day for reminder (e.g. 08:00:00). |
| `days_of_week` | `INT[]` | `DEFAULT ARRAY[0,1,2,3,4,5,6]` | Array of days (0=Sunday..6=Saturday). |
| `is_enabled` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Toggle reminder active state. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_medication_reminders_medication_id`, `idx_medication_reminders_user_id`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.medication_logs`
Intake adherence log tracking whether a medication dose was taken, skipped, or missed.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Intake log identifier. |
| `medication_id`(FK)|`UUID` | `NOT NULL REFERENCES medications(id) ON DELETE CASCADE` | Parent medication ID. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `scheduled_time` | `TIMESTAMPTZ`| `NOT NULL` | Scheduled dose timestamp. |
| `taken_at` | `TIMESTAMPTZ`| `NULL` | Actual time dose was taken. |
| `status` | `TEXT` | `CHECK IN ('taken', 'skipped', 'missed') DEFAULT 'taken'` | Intake adherence result. |
| `notes` | `TEXT` | `NULL` | Reason for skipping/missed dose. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Log creation timestamp. |

- **Indexes**: `idx_medication_logs_medication_id`, `idx_medication_logs_user_id`, `idx_medication_logs_user_scheduled (user_id, scheduled_time DESC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 7: Medical Records Module

#### `public.medical_records`
Stores metadata for documents and images uploaded to Supabase Storage.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Medical record identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `title` | `TEXT` | `NOT NULL` | Document title. |
| `record_type` | `TEXT` | `CHECK IN ('prescription', 'lab_report', 'discharge_summary', 'imaging', 'vaccination', 'insurance', 'other') DEFAULT 'other'` | Type of record. |
| `file_path` | `TEXT` | `NOT NULL` | Object path key in Supabase Storage. |
| `file_type` | `TEXT` | `NULL` | MIME type (e.g. application/pdf). |
| `file_size_bytes`|`BIGINT` | `CHECK (file_size_bytes >= 0)` | File size in bytes. |
| `doctor_name` | `TEXT` | `NULL` | Physician name on record. |
| `facility_name` | `TEXT` | `NULL` | Hospital/clinic facility name. |
| `record_date` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Date on document. |
| `tags` | `TEXT[]` | `DEFAULT '{}'` | Array of search tags. |
| `notes` | `TEXT` | `NULL` | Additional document notes. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_medical_records_user_id`, `idx_medical_records_record_type`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.lab_reports`
Stores structured lab report metrics extracted from medical laboratory tests.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Lab report entry identifier. |
| `record_id` (FK)|`UUID` | `REFERENCES medical_records(id) ON DELETE SET NULL` | Parent document metadata ID. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `lab_name` | `TEXT` | `NULL` | Laboratory facility name. |
| `test_category` | `TEXT` | `NOT NULL` | Test panel (e.g., Hematology, Lipid Profile). |
| `test_name` | `TEXT` | `NOT NULL` | Individual test name (e.g., Hemoglobin). |
| `result_value` | `TEXT` | `NOT NULL` | Measured test result value. |
| `result_unit` | `TEXT` | `NULL` | Unit of measurement (e.g., g/dL). |
| `reference_range`|`TEXT` | `NULL` | Standard normal reference range. |
| `is_abnormal` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Flag for out-of-range lab result. |
| `report_date` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Date test was performed. |
| `file_path` | `TEXT` | `NULL` | Optional direct storage path. |
| `notes` | `TEXT` | `NULL` | Clinical notes on result. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_lab_reports_user_id`, `idx_lab_reports_record_id`, `idx_lab_reports_test_category`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.vaccinations`
Stores user immunization history and upcoming booster due dates.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Vaccination identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `vaccine_name` | `TEXT` | `NOT NULL` | Name of vaccine (e.g. COVID-19, MMR). |
| `dose_number` | `INT` | `CHECK (dose_number > 0) DEFAULT 1` | Dose number in sequence. |
| `administered_date`|`DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Date vaccine was given. |
| `next_dose_due_date`|`DATE`| `NULL` | Due date for next dose/booster. |
| `provider_name` | `TEXT` | `NULL` | Healthcare provider. |
| `batch_number` | `TEXT` | `NULL` | Vaccine lot/batch number. |
| `notes` | `TEXT` | `NULL` | Reaction or dosage notes. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_vaccinations_user_id`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 8: Appointment Module

#### `public.hospitals`
Directory of hospitals, clinics, and emergency healthcare providers.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Hospital facility identifier. |
| `name` | `TEXT` | `NOT NULL` | Facility name. |
| `address` | `TEXT` | `NOT NULL` | Street address. |
| `city` | `TEXT` | `NOT NULL` | City name. |
| `state` | `TEXT` | `NOT NULL` | State or province. |
| `postal_code` | `TEXT` | `NULL` | Postal code. |
| `latitude` | `NUMERIC(10,8)`| `CHECK (latitude >= -90 AND latitude <= 90)` | Geographical latitude. |
| `longitude` | `NUMERIC(11,8)`| `CHECK (longitude >= -180 AND longitude <= 180)` | Geographical longitude. |
| `phone_number` | `TEXT` | `NULL` | Emergency contact phone. |
| `emergency_services_available`|`BOOLEAN`| `NOT NULL DEFAULT FALSE` | 24/7 ER availability indicator. |
| `rating` | `NUMERIC(3,2)`| `CHECK (rating >= 0 AND rating <= 5.0)` | Average facility rating (0-5.0). |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_hospitals_city_state`, `idx_hospitals_emergency`, `idx_hospitals_name_trgm (GIN Trigram)`
- **RLS**: Read-only public access (`SELECT true`).

---

#### `public.appointments`
Stores appointments booked by users with doctors or hospital facilities.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Appointment identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `hospital_id` (FK)|`UUID` | `REFERENCES hospitals(id) ON DELETE SET NULL` | Facility booked. |
| `doctor_name` | `TEXT` | `NOT NULL` | Physician name. |
| `specialty` | `TEXT` | `NULL` | Medical specialty (e.g., Cardiology). |
| `appointment_date`|`TIMESTAMPTZ`| `NOT NULL` | Scheduled date and time. |
| `status` | `TEXT` | `CHECK IN ('scheduled', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled'` | Status of appointment. |
| `reason_for_visit`|`TEXT` | `NULL` | User's chief complaint. |
| `notes` | `TEXT` | `NULL` | Doctor notes or prep instructions. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record last updated timestamp. |

- **Indexes**: `idx_appointments_user_id`, `idx_appointments_hospital_id`, `idx_appointments_user_date (user_id, appointment_date DESC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 9: AI Chat Module

#### `public.conversations`
Chat session containers for AI health assistant interactions.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Conversation session ID. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `title` | `TEXT` | `NOT NULL DEFAULT 'New Conversation'` | Conversation title/topic. |
| `context_summary` |`TEXT` | `NULL` | LLM context summary. |
| `status` | `TEXT` | `CHECK IN ('active', 'archived') DEFAULT 'active'` | Session status. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Session start timestamp. |
| `updated_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Last active timestamp. |

- **Indexes**: `idx_conversations_user_id`, `idx_conversations_user_updated (user_id, updated_at DESC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

#### `public.messages`
Individual message entries exchanged within an AI chat conversation.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Message identifier. |
| `conversation_id`(FK)|`UUID` | `NOT NULL REFERENCES conversations(id) ON DELETE CASCADE` | Parent conversation session. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Associated user ID. |
| `sender` | `TEXT` | `CHECK IN ('user', 'assistant', 'system') NOT NULL` | Origin of message. |
| `content` | `TEXT` | `NOT NULL` | Message text body content. |
| `tokens_used` | `INT` | `CHECK (tokens_used >= 0)` | Token cost of generation. |
| `metadata` | `JSONB` | `DEFAULT '{}'::jsonb` | Additional model parameters/references. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Message timestamp. |

- **Indexes**: `idx_messages_conversation_id`, `idx_messages_user_id`, `idx_messages_conversation_created (conversation_id, created_at ASC)`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

### Phase 10: Notification Module

#### `public.notifications`
Automated system and user notifications for medication reminders, appointment alerts, and health warnings.

| Column Name | Data Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` (PK) | `UUID` | Primary Key, `DEFAULT gen_random_uuid()` | Notification identifier. |
| `user_id` (FK) | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE CASCADE` | Target user ID. |
| `title` | `TEXT` | `NOT NULL` | Notification headline. |
| `message` | `TEXT` | `NOT NULL` | Body text of notification. |
| `type` | `TEXT` | `CHECK IN ('medication_reminder', 'appointment_reminder', 'health_alert', 'system') DEFAULT 'system'` | Category of alert. |
| `reference_id` | `UUID` | `NULL` | Optional ID linking to related appointment or med. |
| `is_read` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Read receipt status. |
| `scheduled_for` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Delivery trigger time. |
| `read_at` | `TIMESTAMPTZ`| `NULL` | Timestamp when user opened notification. |
| `created_at` | `TIMESTAMPTZ`| `NOT NULL DEFAULT NOW()` | Record creation timestamp. |

- **Indexes**: `idx_notifications_user_id`, `idx_notifications_user_unread (user_id, is_read)`, `idx_notifications_scheduled_for`
- **RLS**: Enabled (`auth.uid() = user_id`).

---

## 3. Storage Buckets & Policies

Configured in [`20260728160011_storage_buckets.sql`](file:///C:/Users/MEHER/Documents/HealthSphere/apps/supabase/migrations/20260728160011_storage_buckets.sql):

| Bucket Name | Public Access | Size Limit | Allowed MIME Types | Folder Scope Policy |
| :--- | :--- | :--- | :--- | :--- |
| `avatars` | `true` | 10 MB | `image/jpeg`, `image/png`, `image/webp`, `image/gif` | `(storage.foldername(name))[1] = auth.uid()::text` |
| `medical-records` | `false` | 50 MB | `application/pdf`, `image/jpeg`, `image/png`, `image/webp` | `(storage.foldername(name))[1] = auth.uid()::text` |
| `lab-reports` | `false` | 50 MB | `application/pdf`, `image/jpeg`, `image/png`, `image/webp` | `(storage.foldername(name))[1] = auth.uid()::text` |
| `prescriptions` | `false` | 50 MB | `application/pdf`, `image/jpeg`, `image/png`, `image/webp` | `(storage.foldername(name))[1] = auth.uid()::text` |
| `vaccination-records` | `false` | 50 MB | `application/pdf`, `image/jpeg`, `image/png`, `image/webp` | `(storage.foldername(name))[1] = auth.uid()::text` |
| `insurance-documents` | `false` | 50 MB | `application/pdf`, `image/jpeg`, `image/png`, `image/webp` | `(storage.foldername(name))[1] = auth.uid()::text` |

---

## 4. Trigger & Helper Functions

1. **`public.update_updated_at_column()`**:
   - Automatically updates `updated_at = CURRENT_TIMESTAMP` before any record UPDATE statement.
2. **`public.handle_new_user()`**:
   - SECURITY DEFINER trigger bound `AFTER INSERT` on `auth.users`. Automatically populates empty `profiles` and `health_profiles` rows for new user signups.
