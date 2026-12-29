"""Facts that this repo writes in more than one place must agree.

The other parts of the repo are read as text. Nothing is imported from them.
"""

import ast
import io
import json
import re
from pathlib import Path

import numpy as np
import pytest
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient
from PIL import Image

from app import model
from app.breed_info import load_breed_info, normalise_breed
from app.main import app


ROOT = Path(__file__).resolve().parents[2]


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


# The breed list: model/breeds.json and app/src/breeds.ts.


def test_app_lists_the_same_breeds_as_the_model() -> None:
    app_breeds = re.findall(r'\{ id: "([^"]+)", name: "([^"]+)" \}', read("app/src/breeds.ts"))
    model_breeds = [(breed["id"], breed["name"]) for breed in json.loads(read("model/breeds.json"))]
    # The app sorts by name and the model sorts by class number, so order is not compared.
    assert sorted(app_breeds) == sorted(model_breeds)


# The preprocessing: api/app/model.py, training/dog_detector/train.py and model/model_config.json.


def training_preprocess():
    """Build `preprocess` from the text of train.py, whose imports are not installed here."""
    wanted = [
        node
        for node in ast.parse(read("training/dog_detector/train.py")).body
        if (isinstance(node, ast.FunctionDef) and node.name == "preprocess")
        or (isinstance(node, ast.Assign) and node.targets[0].id in {"MEAN", "STD"})
    ]
    assert len(wanted) == 3, "train.py no longer defines MEAN, STD and preprocess at the top level"
    namespace = {"np": np, "Image": Image, "Path": Path}
    exec(compile(ast.Module(body=wanted, type_ignores=[]), "train.py", "exec"), namespace)
    return namespace["preprocess"]


def test_api_and_training_preprocess_an_image_the_same_way(tmp_path) -> None:
    pixels = np.random.default_rng(0).integers(0, 256, size=(200, 450, 3), dtype=np.uint8)
    image = Image.fromarray(pixels)
    path = tmp_path / "noise.png"
    image.save(path)
    np.testing.assert_array_equal(model.preprocess(image)[0], training_preprocess()(path))


def test_api_preprocessing_matches_the_model_config() -> None:
    config = json.loads(read("model/model_config.json"))
    width, height = config["input_size"]
    assert model.preprocess(Image.new("RGB", (20, 10))).shape == (1, 3, height, width)
    assert model.MEAN.ravel().tolist() == pytest.approx(config["normalization_mean"])
    assert model.STD.ravel().tolist() == pytest.approx(config["normalization_std"])


# The API contract: api/app/main.py, app/src/api.ts, app/src/types.ts and infrastructure/terraform/main.tf.

NOT_CALLED_BY_THE_APP = {"GET /health"}


def api_routes() -> set[str]:
    return {f"{method} {route.path}" for route in app.routes if isinstance(route, APIRoute) for method in route.methods}


def without_names(route: str) -> str:
    """Turn `/v1/breeds/{breed_id}` and `/v1/breeds/${encodeURIComponent(breedId)}` into `/v1/breeds/{}`."""
    return re.sub(r"\$?\{[^}]*\}", "{}", route)


def test_api_gateway_has_one_route_for_each_api_route() -> None:
    blocks = re.findall(r'^resource "aws_apigatewayv2_route" .*?^}', read("infrastructure/terraform/main.tf"), re.M | re.S)
    routes = [re.search(r'route_key\s*=\s*"([^"]+)"', block).group(1) for block in blocks]
    assert sorted(routes) == sorted(api_routes())


def test_app_calls_the_routes_the_api_serves() -> None:
    source = read("app/src/api.ts")
    calls = re.findall(r'fetch\(`\$\{API_URL\}([^`]+)`(?:, \{ method: "(\w+)")?', source)
    assert len(calls) == source.count("${API_URL}"), "a call in api.ts is written in a way this test cannot read"
    called = {without_names(f"{method or 'GET'} {path}") for path, method in calls}
    assert called == {without_names(route) for route in api_routes() - NOT_CALLED_BY_THE_APP}


def app_type_fields(name: str) -> set[str]:
    """Field names of a type in types.ts. A nested field is written `parent.child`."""
    body = re.search(rf"^export type {name} = \{{\n(.*?)^\}};", read("app/src/types.ts"), re.M | re.S).group(1)
    fields, parents = set(), []
    for field, opens, closes in re.findall(r"(\w+)\??:\s*(\{)?|(\})", body):
        if closes:
            parents.pop()
            continue
        fields.add(".".join([*parents, field]))
        if opens:
            parents.append(field)
    return fields


def response_fields(response: dict[str, object], parents: tuple[str, ...] = ()) -> set[str]:
    fields = set()
    for field, value in response.items():
        fields.add(".".join([*parents, field]))
        if isinstance(value, dict):
            fields |= response_fields(value, (*parents, field))
    return fields


def breed_profiles() -> list[dict[str, object]]:
    """The two shapes the API can return: a live lookup, and each stored profile."""
    return [normalise_breed({}, "id"), *load_breed_info().values()]


def test_prediction_fields_match_the_app_type() -> None:
    buffer = io.BytesIO()
    Image.new("RGB", (32, 32), "goldenrod").save(buffer, format="PNG")
    response = TestClient(app).post("/v1/predict", files={"image": ("dog.png", buffer.getvalue(), "image/png")}).json()
    assert response_fields(response) == app_type_fields("Prediction")
    assert response_fields(response["matches"][0]) == app_type_fields("Match")


def test_breed_profile_fields_match_the_app_type() -> None:
    # image_attribution is a known difference. The next test covers it. When the app type gets
    # the field, remove the exception here and the xfail mark there.
    for profile in breed_profiles():
        returned = {field for field in response_fields(profile) if field.split(".")[0] != "image_attribution"}
        assert returned == app_type_fields("BreedInfo")


@pytest.mark.xfail(strict=True, reason="The API returns image_attribution, but BreedInfo in app/src/types.ts does not have it")
def test_app_type_has_the_image_attribution() -> None:
    assert "image_attribution" in app_type_fields("BreedInfo")
