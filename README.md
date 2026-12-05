# House Price Prediction

End-to-end house price prediction: a Jupyter notebook that trains the model,
a FastAPI backend that serves it, and a plain HTML/CSS/JS frontend to try it out.

## What it does

Given a house's features — bedrooms, bathrooms, living area, floors,
waterfront, view and year built — it predicts the sale price in dollars.

## Project layout

```
House-price-prediction/
├── notebooks/
│   ├── program.ipynb   # data cleaning, training and evaluation
│   └── model.pkl       # model saved by the notebook
├── backend/
│   ├── main.py         # FastAPI app: /predict, /health, /ping
│   ├── model.sav       # model served by the API
│   ├── requirements.txt
│   ├── Dockerfile, docker-compose.yml, Procfile, railway.toml
├── Frontend/
│   ├── index.html, script.js, style.css
├── .gitignore
└── .gitattributes
```

## Model

- Dataset: 21,613 houses, 7 features after cleaning (dropped `id`, `date`,
  `zipcode`, coordinates and other unused columns). No missing values.
- Model: `LinearRegression` from scikit-learn, trained on an 80/20 split
  (`random_state=2`).
- Results on the test set: **R² = 0.61**.
- Example: 5 bedrooms, 3 bathrooms, 2000 sqft living, 2 floors, no
  waterfront, view 0, built 2002 → predicted price **$404,197**.

## API

`POST /predict` with JSON:

```json
{
  "bedrooms": 5,
  "bathrooms": 3,
  "sqft_living": 2000,
  "floors": 2,
  "waterfront": 0,
  "view": 0,
  "yr_built": 2002
}
```

Returns `{"predicted_price": 404197.26}`. `GET /health` reports whether the
model loaded; `GET /ping` returns `{"message": "pong"}`. The backend also
serves the frontend as static files when it is running.

## How to run

Notebook:

```bash
pip install pandas numpy scikit-learn jupyter
jupyter notebook notebooks/program.ipynb
```

Backend (from `backend/`):

```bash
pip install -r requirements.txt
python main.py        # serves on port 8000, or $PORT if set
```

Then open `http://localhost:8000` — the frontend is served by the API.
The backend can also be deployed with the included `Dockerfile` or on
Railway (`Procfile`, `railway.toml`).

## Notes

- The notebook reads the dataset from a local file path; point it at the
  dataset CSV before running.
- Re-running the notebook regenerates `notebooks/model.pkl`.
