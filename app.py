# ==========================================
# STUDENTAI - FASTAPI BACKEND
# ==========================================

import joblib
import pandas as pd

from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ==========================================
# INITIALIZE FASTAPI
# ==========================================

app = FastAPI(
    title="StudentAI",
    description="ML Based Student Dropout Prediction System",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

# ==========================================
# LOAD MODEL
# ==========================================

MODEL_PATH = (
    Path(__file__).parent /
    "student_dropout_pipeline.joblib"
)

try:
    model = joblib.load(MODEL_PATH)
    print("Model loaded successfully")

except Exception as e:
    model = None
    print("Model loading failed:", e)


# ==========================================
# 16 SELECTED FEATURES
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

    attendance: int

    educational_special_needs: int

    combined_credited_evaluation_units: float

    curricular_units_approved_1st_sem: float

    curricular_units_approved_2nd_sem: float

    curricular_units_without_evaluations: float

    academic_performance_index_1st_sem: float

    academic_performance_index_2nd_sem: float


# ==========================================
# HOME ROUTE
# ==========================================

@app.get("/")
def home():

    return {
        "project": "StudentAI",
        "message": "Student Dropout Prediction API",
        "status": "Running"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


# ==========================================
# PREDICTION ROUTE
# ==========================================

@app.post("/predict")
def predict_student(data: StudentData):

    if model is None:

        raise HTTPException(
            status_code=503,
            detail="Model is not available"
        )

    try:

        # Convert input into DataFrame

        student = pd.DataFrame([{

            "Age at enrollment":
                data.age_at_enrollment,

            "Course":
                data.course,

            "Application mode":
                data.application_mode,

            "Previous qualification":
                data.previous_qualification,

            "Previous qualification (grade)":
                data.previous_qualification_grade,

            "Admission grade":
                data.admission_grade,

            "Tuition fees up to date":
                data.tuition_fees_up_to_date,

            "Scholarship holder":
                data.scholarship_holder,

            "Daytime/evening attendance":
                data.attendance,

            "Educational special needs":
                data.educational_special_needs,

            "Combined Credited & Evaluation Units":
                data.combined_credited_evaluation_units,

            "Curricular units approved (1st sem)":
                data.curricular_units_approved_1st_sem,

            "Curricular units approved (2nd sem)":
                data.curricular_units_approved_2nd_sem,

            "Curricular units without evaluations":
                data.curricular_units_without_evaluations,

            "Academic Performance Index (1st sem)":
                data.academic_performance_index_1st_sem,

            "Academic Performance Index (2nd sem)":
                data.academic_performance_index_2nd_sem

        }])

        # Prediction

        prediction = model.predict(student)[0]

        confidence = None

        if hasattr(model, "predict_proba"):

            probabilities = model.predict_proba(student)[0]

            confidence = round(
                float(max(probabilities)) * 100, 2
            )

        return {

            "success": True,

            "student_outcome": str(prediction),

            "confidence": confidence,

            "message": "Prediction completed successfully"

        }

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )