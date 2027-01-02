import joblib
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

saved = joblib.load("rent_model.pkl")
model = saved["model"]
scaler = saved["scaler"]
columns = saved["columns"]

app = FastAPI()

# lets your React app call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# the data the form will send
class House(BaseModel):
    bhk: int
    size: float
    bathroom: int
    floor_no: int
    total_floors: int
    area_type: str
    city: str
    furnishing: str
    tenant: str
    contact: str

@app.post("/predict")
def predict(house: House):
    row = {col: 0 for col in columns}
    row["BHK"] = house.bhk
    row["Size"] = house.size
    row["Bathroom"] = house.bathroom
    row["floor_no"] = house.floor_no
    row["total_floors"] = house.total_floors

    choices = [
        "Area Type_" + house.area_type,
        "City_" + house.city,
        "Furnishing Status_" + house.furnishing,
        "Tenant Preferred_" + house.tenant,
        "Point of Contact_" + house.contact,
    ]
    for name in choices:
        if name in row:
            row[name] = 1

    data = scaler.transform([list(row.values())])
    rent = np.expm1(model.predict(data))[0]
    return {"rent": round(float(rent))}