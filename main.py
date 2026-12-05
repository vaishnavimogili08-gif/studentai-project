# ==========================================
# STUDENTAI - FASTAPI + MYSQL BACKEND
# ==========================================

import joblib
import pandas as pd

from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from db import get_db_connection


# ==========================================
# 1. LOAD TRAINED MODEL
# ==========================================

MODEL_PATH = Path(__file__).parent / "student_dropout_16_features.joblib"

try:
    model = joblib.load(MODEL_PATH)
    print("Random Forest Model Loaded Successfully!")

except Exception as e:
    model = None
    print("Model Loading Failed:", e)


# ==========================================
# 2. CREATE FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="StudentAI",
    description="Student Dropout Prediction System",
    version="2.0"
)


# ==========================================
# 3. CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# 4. DEFINE 16 INPUT FEATURES
# ==========================================

class StudentData(BaseModel):

    age_at_enrollment: float
    course: int
    application_mode: int
    previous_qualification: int
    previous_qualification_grade: float
    admission_grade: float
    tuition_fees_up_to_date: int
    scholarship_holder: int
    daytime_evening_attendance: int
    educational_special_needs: int

    combined_credited_evaluation_units: float
    curricular_units_1st_sem_approved: float
    curricular_units_2nd_sem_approved: float
    curricular_units_without_evaluations_combined: float

    academic_performance_index_1st_semester: float
    academic_performance_index_2nd_semester: float


# ==========================================
# 5. HOME ROUTE
# ==========================================

from fastapi.responses import FileResponse
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

@app.get("/")
def home():
    return FileResponse(BASE_DIR / "index.html")
@app.get("/style.css")
def get_css():
    return FileResponse(
        BASE_DIR / "style.css",
        media_type="text/css"
    )


@app.get("/script.js")
def get_javascript():
    return FileResponse(
        BASE_DIR / "script.js",
        media_type="application/javascript"
    )

# ==========================================
# 6. HEALTH CHECK
# ==========================================

@app.get("/health")
def health():

    return {
        "status": "healthy" if model is not None else "unhealthy",
        "model_loaded": model is not None
    }


# ==========================================
# 7. SAVE PREDICTION IN MYSQL
# ==========================================

def save_prediction(data, prediction):

    connection = None
    cursor = None

    try:

        connection = get_db_connection()

        if connection is None:
            raise Exception("Unable to connect to MySQL")

        cursor = connection.cursor()

        query = """
        INSERT INTO student_predictions (
            age_at_enrollment,
            course,
            application_mode,
            previous_qualification,
            previous_qualification_grade,
            admission_grade,
            tuition_fees_up_to_date,
            scholarship_holder,
            daytime_evening_attendance,
            educational_special_needs,
            combined_credited_evaluation_units,
            curricular_units_1st_sem_approved,
            curricular_units_2nd_sem_approved,
            curricular_units_without_evaluations_combined,
            academic_performance_index_1st_semester,
            academic_performance_index_2nd_semester,
            predicted_outcome
        )
        VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s, %s, %s
        )
        """

        values = (
            data.age_at_enrollment,
            data.course,
            data.application_mode,
            data.previous_qualification,
            data.previous_qualification_grade,
            data.admission_grade,
            data.tuition_fees_up_to_date,
            data.scholarship_holder,
            data.daytime_evening_attendance,
            data.educational_special_needs,
            data.combined_credited_evaluation_units,
            data.curricular_units_1st_sem_approved,
            data.curricular_units_2nd_sem_approved,
            data.curricular_units_without_evaluations_combined,
            data.academic_performance_index_1st_semester,
            data.academic_performance_index_2nd_semester,
            str(prediction)
        )

        cursor.execute(query, values)

        connection.commit()

        print("Student Prediction Saved Successfully!")

        return True

    except Exception as e:

        print("MySQL Saving Error:", e)

        if connection:
            connection.rollback()

        return False

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 8. PREDICTION API
# ==========================================

@app.post("/predict")
def predict_student(data: StudentData):

    if model is None:

        raise HTTPException(
            status_code=503,
            detail="Model is not loaded"
        )

    try:

        student = pd.DataFrame([{

            "Age at enrollment": data.age_at_enrollment,

            "Course": data.course,

            "Application mode": data.application_mode,

            "Previous qualification": data.previous_qualification,

            "Previous qualification (grade)": data.previous_qualification_grade,
 
 "Admission grade": data.admission_grade,

            "Tuition fees up to date": data.tuition_fees_up_to_date,

            "Scholarship holder": data.scholarship_holder,

            "Daytime/evening attendance": data.daytime_evening_attendance,

            "Educational special needs": data.educational_special_needs,

            "Combined Credited & Evaluation Units":
                data.combined_credited_evaluation_units,

            "Curricular units 1st sem (approved)":
                data.curricular_units_1st_sem_approved,

            "Curricular units 2nd sem (approved)":
                data.curricular_units_2nd_sem_approved,

            "Curricular Units Without Evaluations (Combined)":
                data.curricular_units_without_evaluations_combined,

            "Academic Performance Index (1st Semester)":
                data.academic_performance_index_1st_semester,

            "Academic Performance Index (2nd Semester)":
                data.academic_performance_index_2nd_semester

        }])

        # Generate prediction
        prediction = model.predict(student)[0]

        # Save details and prediction in MySQL
        database_saved = save_prediction(data, prediction)

        return {
            "success": True,
            "student_outcome": str(prediction),
            "model": "Random Forest",
            "features": 16,
            "database_saved": database_saved,
            "message": (
                "Prediction generated and saved successfully"
                if database_saved
                else "Prediction generated, but database saving failed"
            )
        }

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )