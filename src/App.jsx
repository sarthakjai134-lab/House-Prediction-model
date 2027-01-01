import { useState } from "react";

const dropdowns = {
  city: ["Bangalore", "Chennai", "Delhi", "Hyderabad", "Kolkata", "Mumbai"],
  area_type: ["Super Area", "Carpet Area", "Built Area"],
  furnishing: ["Unfurnished", "Semi-Furnished", "Furnished"],
  tenant: ["Bachelors/Family", "Bachelors", "Family"],
  contact: ["Contact Owner", "Contact Agent", "Contact Builder"],
};

const numbers = {
  bhk: "BHK",
  size: "Size (sq ft)",
  bathroom: "Bathrooms",
  floor_no: "Floor (0 = ground)",
  total_floors: "Total floors",
};

const limits = {
  bhk: [1, 6], size: [100, 4000], bathroom: [1, 6],
  floor_no: [-2, 50], total_floors: [0, 80],
};

function App() {
  const [form, setForm] = useState({
    bhk: 2, size: 1000, bathroom: 2, floor_no: 1, total_floors: 5,
    city: "Mumbai", area_type: "Super Area", furnishing: "Semi-Furnished",
    tenant: "Family", contact: "Contact Owner",
  });
  const [result, setResult] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult("Predicting...");
    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResult(`Estimated rent: ₹${data.rent.toLocaleString("en-IN")}`);
    } catch {
      setResult("Could not get a prediction. Check the inputs and the API.");
    }
  };

  return (
    <main>
      <h1>House Rent Predictor</h1>
      <form onSubmit={handleSubmit}>
        {Object.entries(numbers).map(([name, label]) => (
          <label key={name}>
            {label}
            <input type="number" name={name} value={form[name]}
              min={limits[name][0]} max={limits[name][1]}
              onChange={handleChange} required />
          </label>
        ))}

        {Object.entries(dropdowns).map(([name, options]) => (
          <label key={name}>
            {name.replace("_", " ")}
            <select name={name} value={form[name]} onChange={handleChange}>
              {options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        ))}

        <button>Predict rent</button>
      </form>
      <h2>{result}</h2>
    </main>
  );
}

export default App;