<h1 align="center">DetectoDog</h1>

<p align="center">
  <strong>Identifies the likely breed of a dog from a photograph.</strong><br>
  An Expo app, an API that runs two ONNX models, and Terraform for AWS. The breed model recognises 120 breeds and returns its three closest matches.
</p>

<p align="center">
  <a href="https://github.com/mm-camelcase/detectodog/actions/workflows/verify.yml"><img alt="Verify" src="https://github.com/mm-camelcase/detectodog/actions/workflows/verify.yml/badge.svg"></a>
  <img alt="Expo" src="https://img.shields.io/badge/Expo-555555?logo=expo&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white">
  <img alt="ONNX Runtime" src="https://img.shields.io/badge/ONNX_Runtime-005CED?logo=onnx&logoColor=white">
</p>

<p align="center">
  <a href="#run-it">Run it</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#results">Results</a> ·
  <a href="#app">App</a> ·
  <a href="#aws">AWS</a> ·
  <a href="#scope">Scope</a> ·
  <a href="AGENTS.md">For agents</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/overview-dark.svg">
    <img src="docs/readme/overview-light.svg" width="560" alt="Diagram: The Expo app, on Android and the web, sends a photo through API Gateway to the API. The API is FastAPI in one container on AWS Lambda. It runs the breed model detectodog-1.0, which knows 120 breeds, then the dog detector dog-detector-1.0, and the answer is three breed matches or no dog found. Photos are processed in memory and are not stored. The API fetches breed profiles from the Stratonauts Dog API and keeps a local fallback.">
  </picture>
</p>

**Status:** working demo. An Expo app for Android and the web, an API that runs two ONNX models, and Terraform for AWS.

**Stack:** Expo and React Native (TypeScript), FastAPI, ONNX Runtime, Terraform, AWS Lambda.

## What it shows

- **Two models in one request.** A 120-breed model, then a small dog detector that reads its output. Both run in one Lambda container: [`api/app/model.py`](api/app/model.py), [`api/Dockerfile`](api/Dockerfile).
- **Model figures with their source.** The detector's test results are in [`model/dog-detector-evaluation.json`](model/dog-detector-evaluation.json). The breed model's figure and its caveat are in [`model/model_config.json`](model/model_config.json).
- **One app for Android and the web.** An Expo app in [`app/`](app/App.tsx). The web build is an installable PWA: [`manifest.webmanifest`](app/public/manifest.webmanifest).
- **AWS in one Terraform stack.** API Gateway, Lambda, ECR, S3, CloudFront, logs and a budget alert: [`infrastructure/terraform/main.tf`](infrastructure/terraform/main.tf).
- **CI that starts the real Android build.** [`verify.yml`](.github/workflows/verify.yml) checks the app, the API and Terraform. It also builds the Android release and launches it on an emulator.

## Run it

Run the API with Python 3.12:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r api/requirements-dev.txt
PYTHONPATH=api uvicorn app.main:app --reload
```

Send it a photo:

```bash
curl -F image=@dog.jpg http://127.0.0.1:8000/v1/predict
```

Run the app with Node.js 20 or newer:

```bash
cd app
cp .env.example .env
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` in `app/.env` before running the app.

## How it works

```mermaid
flowchart LR
    A["Photo"] --> B["Breed model<br/>detectodog-1.0"]
    B --> C["Dog detector<br/>dog-detector-1.0"]
    C -->|"Dog"| D["Three breed matches"]
    C -->|"Not a dog"| E["No dog found"]
```

DetectoDog uses two separate ONNX models:

- `detectodog-1.0` recognises 120 dog breeds. It is an EfficientNet-B0 model trained on the [Stanford Dogs data set](http://vision.stanford.edu/aditya86/ImageNetDogs/).
- `dog-detector-1.0` decides whether the image is likely to contain a dog. It is a small classifier trained from the breed model's output. It prevents weak forced matches for images such as landscapes, vehicles and furniture. The original breed model remains unchanged.

Both models are packaged in one API container and run inside the same Lambda request. There is one public API and no second service to operate.

Photos are processed in memory and are not stored by the API.

Breed profiles are supplied by the free [Stratonauts Dog API](https://dogapi.dog/). The API service fetches current details by breed and keeps a versioned local fallback, so the app still works if the provider is temporarily unavailable.

## Results

The breed model has 84.36% best-epoch accuracy on the Stanford Dogs test split (12,000 training images, 8,580 test images). The same split was used to pick the epoch, so it is not an untouched final-test figure.

Detector results on 708 test images (634 dog, 74 not dog), from [`model/dog-detector-evaluation.json`](model/dog-detector-evaluation.json):

| Metric | Value |
| --- | --- |
| ROC AUC | 0.990 |
| Test samples | 708 |
| Dog recall | 96.8% |
| Not-dog precision | 76.7% |

The [training notebook](detectodog_final_structured.ipynb) covers data preparation, augmentation, transfer learning and evaluation for the breed model. You can also [view it in nbviewer](https://nbviewer.org/github/mm-camelcase/detectodog/blob/main/detectodog_final_structured.ipynb). The [dog detector scripts](training/dog_detector/README.md) cover data acquisition, training, ONNX export and evaluation.

## App

The Expo app runs on Android and the web. It can take a photo or use one from the photo library, submit it for classification, save results locally and share a result.

The web app is an installable PWA. The Expo EAS `preview` profile is configured to build an Android APK. No APK is published in this repository.

## AWS

Terraform provisions one production environment in `eu-west-1`:

- API Gateway and Lambda for inference
- ECR for the API container and both ONNX models
- S3 and CloudFront for the web app
- CloudWatch logs and an AWS budget alert

Setup and deployment steps are in the [Terraform README](infrastructure/terraform/README.md).

The Lambda scales to zero when unused. Expected portfolio usage is approximately €0–€5 per month.

## Scope

- **A visual estimate from a photograph.** The breed model knows 120 breeds and returns its three closest matches. A mixed breed, or a breed outside the 120, can come back as a low-confidence result. It is not a genetic test.
- **Breed profiles from third-party data.** They cover the model's labels where that data has the breed.
- **Breed accuracy of 84.36%.** It is the best-epoch figure, on the split that picked the epoch.
- **The Android app builds from source.** CI builds the release and launches it on an emulator, in GitHub Actions.
- **API tests with a stub in place of the models.** They test the API around inference.

## Work on it

```bash
make check
```

`make check` runs the app, API and Terraform checks on your machine. It needs Node, Python 3 with pip, Terraform and a network connection. GitHub Actions runs the same checks on every push and pull request. It also builds and launches the Android release on an emulator to catch startup crashes.

To check the app only:

```bash
cd app
npm run verify
```

Coding agents: read [`AGENTS.md`](AGENTS.md) first. It has the commands, the layering and the rules for this repo.

## Related

- [`app/README.md`](app/README.md): app configuration, the web build and the Android APK builds.
- [`api/README.md`](api/README.md): the endpoints, the upload limit and how the serving model is re-exported.
- [`infrastructure/terraform/README.md`](infrastructure/terraform/README.md): the deployment steps.
- [`training/dog_detector/README.md`](training/dog_detector/README.md): the data and training for the dog detector.
- [Stanford Dogs data set](http://vision.stanford.edu/aditya86/ImageNetDogs/) and the [Stratonauts Dog API](https://dogapi.dog/).

## Licence

[MIT](LICENSE)
