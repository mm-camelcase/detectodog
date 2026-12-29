"""Runs the two real ONNX models from `model/`. Nothing here is mocked."""

import io

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app
from app.model import load_labels, load_session, predict_with_dog_gate, preprocess


@pytest.fixture(scope="module")
def image() -> Image.Image:
    pixels = np.random.default_rng(0).integers(0, 256, size=(48, 64, 3), dtype=np.uint8)
    return Image.fromarray(pixels)


def test_breed_model_returns_one_finite_score_per_label(image) -> None:
    logits = load_session().run(["logits"], {"image": preprocess(image)})[0]
    assert logits.shape == (1, len(load_labels()))
    assert np.isfinite(logits).all()


def test_scores_are_probabilities_over_all_breeds(image) -> None:
    labels = load_labels()
    matches, dog_probability = predict_with_dog_gate(image, top_k=len(labels))
    confidences = [match["confidence"] for match in matches]
    assert {match["breed_id"] for match in matches} == {label["id"] for label in labels}
    assert all(0 <= confidence <= 1 for confidence in confidences)
    assert confidences == sorted(confidences, reverse=True)
    # Each confidence is rounded to 4 places, so 120 of them can be off by 0.006.
    assert sum(confidences) == pytest.approx(1, abs=0.01)
    assert 0 <= dog_probability <= 1


def test_predict_route_answers_from_the_real_models(image) -> None:
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    response = TestClient(app).post("/v1/predict", files={"image": ("noise.png", buffer.getvalue(), "image/png")})
    assert response.status_code == 200
    body = response.json()
    assert len(body["matches"]) == 3
    assert 0 <= body["dog_probability"] <= 1
    assert body["prediction_quality"] in {"good", "uncertain", "not_dog"}
