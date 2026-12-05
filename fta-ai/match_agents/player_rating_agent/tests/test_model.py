from app.features import FEATURE_FIELDS, empty_features
from app.model import RatingModel


def test_model_requires_enough_official_samples(tmp_path):
    model = RatingModel(str(tmp_path / "model.joblib"))
    try:
        model.train([{"actualRating": 7.0}])
    except ValueError as exc:
        assert "20" in str(exc)
    else:
        raise AssertionError("Training must require a meaningful labeled sample")


def test_untrained_model_does_not_claim_a_prediction(tmp_path):
    model = RatingModel(str(tmp_path / "model.joblib"))
    prediction, version = model.predict(empty_features())
    assert prediction is None
    assert version == "baseline-v1"


def test_trained_artifact_can_be_loaded_by_the_serving_model(tmp_path):
    model_path = tmp_path / "player-rating.joblib"
    model = RatingModel(str(model_path))
    samples = []
    for index in range(30):
        row = empty_features()
        row.update({
            "minutesPlayed": 60 + (index % 31),
            "goals": index % 4,
            "assists": index % 3,
            "shots": index % 6,
            "shotsOnTarget": index % 3,
            "completedPasses": index * 2,
            "tackles": index % 5,
            "fouls": index % 2,
        })
        samples.append({**row, "actualRating": float(5 + (index % 5))})
    trained = model.train(samples)
    reloaded = RatingModel(str(model_path))
    prediction, version = reloaded.predict(samples[0])
    assert prediction is not None
    assert 0.0 <= prediction <= 10.0
    assert version == trained["version"]
    assert set(FEATURE_FIELDS) == set(empty_features())
