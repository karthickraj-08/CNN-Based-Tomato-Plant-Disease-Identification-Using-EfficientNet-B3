# CNN-Based Tomato Plant Disease Identification Using EfficientNet-B3

A responsive React showcase for **CNN-Based Tomato Plant Disease Identification Using EfficientNet-B3**. The frontend is complete as a standalone project and is prepared to connect to the existing Flask inference service once its URL, request contract, response shape, and class mapping are available.

> **Current integration status:** no Flask backend is included or configured. Live prediction remains disabled until the actual backend contract is confirmed. No example predictions, class names, or performance metrics are fabricated.

## Features

- Project overview, objectives, AI methodology, and model pipeline.
- Responsive navigation, section anchors, mobile menu, and motion-aware transitions.
- EfficientNet-B3 architecture overview and supplied training configuration.
- Five requested disease/healthy-leaf cards with symptoms and prevention guidance; their order is visibly marked unverified against the trained model.
- Live predictions remain disabled until a verified five-class model output order is configured.
- Image upload with drag and drop, preview, removal/replacement, JPG/JPEG/PNG validation, and a 10 MB limit.
- Prediction interface designed for the real API, including confidence warnings and a five-class probability chart.
- Honest API-not-configured state; no mock backend or fallback predictions.
- Limitations, future directions, technology stack, and project links.
- Vercel SPA routing configuration.

## Technology

- React 18, JavaScript, Vite
- Tailwind CSS, custom responsive styles
- Framer Motion, Lucide React, Recharts, Axios
- Flask API integration (to be configured); TensorFlow/Keras model is hosted by the existing backend

## Model and methodology

The project brief specifies EfficientNet-B3, 224 × 224 image input, five output classes, 8 feature-extraction epochs, 7 fine-tuning epochs, and a 25% confidence threshold. It also describes global average pooling, dense layers, dropout, EarlyStopping, and ReduceLROnPlateau.

These are project-provided specifications, not independently verified against the saved `.h5` model or training logs. No accuracy, precision, recall, F1-score, confusion matrix, or other evaluation metrics are shown. The five cards display the requested names—Tomato Leaf Mold, Tomato Bacterial Spot, Tomato Early Blight, Tomato Late Blight, and Tomato Healthy Leaf—in the supplied order. This list is not proof of the trained model mapping. Verify exact class labels and output indices from the model/backend before enabling inference. The card artwork is illustrative, not a model result or a diagnostic image.

## Disease categories and prevention

The showcase displays the five requested categories below. The labels and their displayed order have **not** been verified against the trained model. The cards use original illustrative artwork; the symptoms are general educational descriptions, not an image-based diagnosis.

| Requested category | Typical visible symptoms | Prevention guidance |
| --- | --- | --- |
| Tomato Leaf Mold | Pale or yellow areas on upper leaf surfaces; olive-gray growth may appear underneath in humid conditions. | Improve airflow and spacing, water at soil level, and remove infected leaves and debris. |
| Tomato Bacterial Spot | Small, dark, water-soaked or angular leaf spots, sometimes with yellow halos. | Use healthy seed and transplants, avoid handling wet plants, and clean tools. |
| Tomato Early Blight | Brown spots with concentric rings, often on older lower leaves with surrounding yellowing. | Rotate crops, mulch soil, maintain airflow, and avoid overhead watering. |
| Tomato Late Blight | Irregular water-soaked dark lesions that may expand quickly; pale growth can appear underneath in damp weather. | Use healthy transplants, monitor during wet weather, and keep foliage as dry as practical. |
| Tomato Healthy Leaf | Even green color and intact tissue without obvious spots, lesions, or unusual growth. | Maintain spacing, consistent watering, clean tools, and regular plant checks. |

These categories are frontend content only. They do not add classes to, or confirm compatibility with, the trained model.

## Screenshots

Screenshots are not included yet. Add genuine captures of the running application here when available; prediction screenshots should come from the connected model, not sample data.

## Requirements

- Node.js 18 or newer
- npm

## Local development

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The site can run without `.env`; in that state the demo clearly reports that the AI service is not configured. Do not put backend secrets in Vite environment variables because frontend variables are public in the built client.

## API integration

The current frontend waits for the real Flask backend details. Once available:

1. Confirm the prediction route, upload field name, accepted image format, CORS origin, response schema, and model class-index mapping from the backend source.
2. Set the required environment variables:

   ```dotenv
   VITE_API_BASE_URL=https://your-deployed-flask-service.example
   VITE_PREDICTION_ENDPOINT=the-confirmed-prediction-route
   VITE_UPLOAD_FIELD=the-confirmed-multipart-file-field
   VITE_MODEL_CLASS_ORDER=verified_label_0|verified_label_1|verified_label_2|verified_label_3|verified_label_4
   ```

   Replace all example values with the exact contract and labels found in the backend/model. The class-order variable must contain five unique labels in model output-index order; the frontend compares every returned probability entry against that order and keeps analysis disabled if it is missing.
3. Configure Flask CORS to allow the exact Vercel production origin (and local development origin if needed). Do not use wildcard origins with credentials.
4. Adapt the response normalizer in `src/App.jsx` to the actual API response if it differs from this expected JSON shape:

   ```json
   {
     "predicted_class": "exact model class label",
     "confidence": 0.87,
     "probabilities": [
       { "class_name": "verified_label_0", "probability": 0.87 },
       { "class_name": "verified_label_1", "probability": 0.04 },
       { "class_name": "verified_label_2", "probability": 0.03 },
       { "class_name": "verified_label_3", "probability": 0.02 },
       { "class_name": "verified_label_4", "probability": 0.04 }
     ]
   }
   ```

   `confidence` and `probability` may be fractions from 0 to 1 or percentages from 0 to 100. The probability entries must appear in the configured class-order sequence. The sample above documents the frontend integration contract; it is not a prediction or a claim about the existing backend's current response.
5. Confirm that the five requested card categories match the verified class-index mapping. If labels or order differ, update the displayed mapping intentionally before enabling API calls. Do not treat frontend categories as model classes.

`VITE_PREDICTION_ENDPOINT`, `VITE_UPLOAD_FIELD`, and `VITE_MODEL_CLASS_ORDER` are intentionally blank in `.env.example`. The backend files were not present during frontend implementation, so the route, multipart field, and model mapping are not guessed.

## Production build

```powershell
npm run build
```

Vite writes the production bundle to `dist/`. `vercel.json` rewrites requests to the SPA entry point so client routes continue to load after refresh.

## Deploy to Vercel

1. Push this frontend project to a Git repository.
2. Import the repository in Vercel. Vercel should detect Vite automatically.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Add `VITE_API_BASE_URL`, `VITE_PREDICTION_ENDPOINT`, `VITE_UPLOAD_FIELD`, and `VITE_MODEL_CLASS_ORDER` in Vercel Project Settings → Environment Variables after confirming the backend contract and exact class order.
5. Redeploy after setting or changing environment variables.
6. Configure Flask CORS to permit the deployed Vercel origin.

Live demo URL: https://tomato-disease-detection-ten.vercel.app

## Known limitations

- Prediction is unavailable until the real Flask API is configured and CORS is set up.
- The frontend expects the response contract above until the backend adapter is updated to match the actual API.
- Exact model labels and disease recommendations require the backend/model mapping.
- Input image quality and the model's five trained classes constrain useful predictions.
- Output is informational and is not a replacement for expert agricultural diagnosis.
- External hero photography and Google Fonts require network access.

## Future enhancements

Planned ideas—not current functionality—include Grad-CAM explainability, more verified crop/disease classes, multilingual support, a mobile application, weather-based risk analysis, and expanded agricultural recommendations.
