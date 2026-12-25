# Model Card — House Price Prediction

## Model

`LinearRegression` from scikit-learn, trained in `notebooks/program.ipynb`
and served by the FastAPI backend in `backend/main.py`
(`backend/model.sav`). A plain HTML/CSS/JS frontend in `Frontend/`
calls the API.

## Data

21,613 houses, reduced to 7 features after cleaning (identifier, date,
zipcode, coordinates and other unused columns dropped; no missing values):

- bedrooms, bathrooms, sqft_living, floors, waterfront (0/1),
  view (0–4), yr_built

Location, lot size, condition and renovation history are not used, even
though they can strongly affect price.

## Reported results

- 80/20 train/test split (`random_state=2`).
- **Test R² = 0.61** — the model explains about 61% of the variance in
  sale price on the held-out set.
- Example: 5 bedrooms, 3 bathrooms, 2000 sqft living, 2 floors, no
  waterfront, view 0, built 2002 → predicted price $404,197.

## Limitations

- A linear model assumes each feature adds a fixed amount to the price,
  so it cannot capture interactions (for example, extra living area
  being worth more in some areas than others) or diminishing returns.
- Without location features, two similar houses in different areas get
  similar predictions even if their market prices differ a lot.
- Predictions outside the range of the training data are extrapolations.
  The API validates inputs against training-like ranges (for example
  `waterfront` must be 0 or 1, `view` 0–4, `sqft_living` above 0) and
  rejects impossible values with a 422 response, and a negative
  extrapolated price is clamped to 0 — but a valid-looking input can
  still produce an unreliable price.
- Treat the output as a rough estimate for learning purposes, not a
  valuation.

## API

`POST /predict` with the seven features as JSON returns
`{"predicted_price": ...}`. `GET /health` reports whether the model
loaded; `GET /ping` returns `{"message": "pong"}`.

## How to run

```bash
cd backend
pip install -r requirements.txt
python main.py        # serves on port 8000, or $PORT if set
```

Then open http://localhost:8000 — the frontend is served by the API.
