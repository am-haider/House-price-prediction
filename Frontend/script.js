document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('predictionForm');
    const resultContainer = document.getElementById('resultContainer');
    const predictedPriceElement = document.getElementById('predictedPrice');
    const loader = document.getElementById('loader');
    const btnText = document.querySelector('.btn-text');
    const predictBtn = document.getElementById('predictBtn');

    // FastAPI validation errors (422) return detail as a list of objects,
    // while other errors return it as a string. Handle both shapes.
    const formatDetail = (detail) => {
        if (typeof detail === 'string') return detail;
        if (Array.isArray(detail)) {
            return detail.map((item) => item.msg || JSON.stringify(item)).join('; ');
        }
        return '';
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Check if running via file protocol
        if (window.location.protocol === 'file:') {
            alert('Error: You are running the HTML file directly. Please use http://localhost:8000 instead to communicate with the backend.');
            return;
        }

        const formData = new FormData(form);
        const data = {
            bedrooms: parseInt(formData.get('bedrooms'), 10),
            bathrooms: parseFloat(formData.get('bathrooms')),
            sqft_living: parseFloat(formData.get('sqft_living')),
            floors: parseFloat(formData.get('floors')),
            waterfront: formData.get('waterfront') ? 1 : 0,
            view: parseInt(formData.get('view'), 10),
            yr_built: parseInt(formData.get('yr_built'), 10)
        };

        // Guard against empty/invalid fields sending NaN to the API
        // (JSON.stringify would turn NaN into null and fail validation).
        const numericFields = ['bedrooms', 'bathrooms', 'sqft_living', 'floors', 'view', 'yr_built'];
        if (numericFields.some((field) => !Number.isFinite(data[field]))) {
            alert('Please fill in every field with a valid number.');
            return;
        }

        // Show loading state and stop double submissions
        loader.style.display = 'block';
        btnText.style.opacity = '0.5';
        predictBtn.disabled = true;
        resultContainer.classList.add('hidden');

        try {
            const response = await fetch('https://house-price-prediction-by.up.railway.app/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                let errorMsg = 'Failed to get prediction';
                const errorText = await response.text();
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMsg = formatDetail(errorJson.detail) || errorMsg;
                } catch (e) {
                    errorMsg = errorText || errorMsg;
                }

                if (window.location.port === '5500') {
                    errorMsg += '\n\nTIP: You are using Port 5500 (Live Server). Please use Port 8000 for full backend connectivity.';
                }
                
                throw new Error(errorMsg);
            }

            const result = await response.json();
            if (!Number.isFinite(result.predicted_price)) {
                throw new Error('Unexpected response from server');
            }

            // Format number with commas
            const formattedPrice = new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(result.predicted_price);

            predictedPriceElement.textContent = formattedPrice;
            
            // Show result with animation
            resultContainer.classList.remove('hidden');
            resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        } catch (error) {
            console.error('Error:', error);
            alert('Error: ' + error.message);
        } finally {
            // Hide loading state
            loader.style.display = 'none';
            btnText.style.opacity = '1';
            predictBtn.disabled = false;
        }
    });
});
