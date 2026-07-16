import json
from app.config import settings


def _load_schemes():
    with open(settings.SCHEMES_DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def score_scheme(scheme: dict, profile: dict) -> tuple[int, list[str]]:
    """
    Rule-based match scoring. Each matching criterion adds weight;
    each violated hard constraint zeroes out the match.
    Returns (match_percent, reasons).
    """
    elig = scheme["eligibility"]
    reasons = []
    score = 40  # base score for any scheme in the candidate pool

    # Occupation check (hard constraint)
    allowed_occupations = elig.get("occupation", ["any"])
    if "any" not in allowed_occupations and profile.get("occupation") not in allowed_occupations:
        return 0, [f"Occupation '{profile.get('occupation')}' not eligible for this scheme"]
    else:
        score += 25
        reasons.append("Occupation matches")

    # State check (hard constraint if scheme is state-specific)
    scheme_state = elig.get("state", "any")
    if scheme_state != "any":
        if profile.get("state") and profile["state"].lower() == scheme_state.lower():
            score += 15
            reasons.append(f"State matches ({scheme_state})")
        else:
            return 0, [f"This is a {scheme_state}-specific scheme"]

    # Land holding check (soft constraint)
    max_land = elig.get("land_holding_max_acres")
    if max_land is not None and profile.get("land_holding_acres") is not None:
        if profile["land_holding_acres"] <= max_land:
            score += 10
            reasons.append(f"Land holding within {max_land} acre limit")
        else:
            score -= 20
            reasons.append(f"Land holding exceeds {max_land} acre limit")

    # Income check (soft constraint)
    max_income = elig.get("income_max_annual")
    if max_income is not None and profile.get("annual_income") is not None:
        if profile["annual_income"] <= max_income:
            score += 10
            reasons.append(f"Income within ₹{max_income:,} limit")
        else:
            score -= 25
            reasons.append(f"Income exceeds ₹{max_income:,} limit")

    score = max(0, min(100, score))
    return score, reasons


def get_top_matches(profile: dict, top_n: int = 5) -> list[dict]:
    schemes = _load_schemes()
    results = []
    for scheme in schemes:
        match_percent, reasons = score_scheme(scheme, profile)
        if match_percent > 0:
            results.append({
                "scheme_id": scheme["id"],
                "scheme_name": scheme["name"],
                "match_percent": match_percent,
                "reasons": reasons,
            })
    results.sort(key=lambda r: r["match_percent"], reverse=True)
    return results[:top_n]
