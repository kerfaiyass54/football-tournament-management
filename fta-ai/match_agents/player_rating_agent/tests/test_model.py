from app.model import RatingModel

def test_model_requires_enough_official_samples(tmp_path):
    model = RatingModel(str(tmp_path / "model.joblib"))
    try:
        model.train([{"actualRating": 7.0}])
    except ValueError as exc:
        assert "20" in str(exc)
    else:
        raise AssertionError("Training must require a meaningful labeled sample")
