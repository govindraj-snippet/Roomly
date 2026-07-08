"""
Matching Service for Roommate Compatibility Scoring.

This service implements a compatibility algorithm that scores potential
roommate matches based on GPS distance, lifestyle, budget, food, and age
preferences.

Scoring Breakdown (100 points total):
- Distance:  25 points (GPS proximity via Haversine, falls back to city match)
- Budget:    25 points (budget range compatibility)
- Lifestyle: 30 points (smoking, drinking, sleep schedule, cleanliness)
- Food:      10 points (dietary compatibility)
- Age:       10 points (age difference)
"""

from typing import Optional, Tuple, List, Dict, Any
from dataclasses import dataclass
from datetime import date

from app.models.preference import Preference, DEFAULT_SEARCH_RADIUS_KM
from app.models.user import User
from app.services.distance_service import DistanceService

# Weights - must sum to 100.
WEIGHT_DISTANCE = 25
WEIGHT_BUDGET = 25
WEIGHT_LIFESTYLE = 30
WEIGHT_FOOD = 10
WEIGHT_AGE = 10

# Lifestyle sub-weights - must sum to WEIGHT_LIFESTYLE.
LIFESTYLE_WEIGHT_SMOKING = 8
LIFESTYLE_WEIGHT_DRINKING = 8
LIFESTYLE_WEIGHT_SLEEP = 8
LIFESTYLE_WEIGHT_CLEANLINESS = 6


@dataclass
class CompatibilityResult:
    """Result of compatibility calculation."""
    score: int  # 0-100
    factors: Dict[str, Any]
    details: Dict[str, Any]


class MatchingService:
    """Service for calculating roommate compatibility scores."""

    @staticmethod
    def calculate_compatibility_score(
        user1_preferences: Preference,
        user1_profile: User,
        user2_preferences: Preference,
        user2_profile: User,
        distance_km: Optional[float] = None,
    ) -> CompatibilityResult:
        """
        Calculate compatibility score between two users.

        Returns a score from 0-100 with detailed breakdown.

        Args:
            user1_preferences: First (searching) user's preferences.
            user1_profile: First user's profile data.
            user2_preferences: Second (candidate) user's preferences.
            user2_profile: Second user's profile data.
            distance_km: Pre-computed Haversine distance in km between the
                two users' current locations, if already known by the caller
                (e.g. computed once via NearbyService during a bulk search).
                If not supplied, this method will compute it itself when
                both users have GPS coordinates set.

        Returns:
            CompatibilityResult with score and detailed breakdown.
        """
        factors: Dict[str, Any] = {}
        details: Dict[str, Any] = {}

        # Skip if users are the same
        if user1_preferences.user_id == user2_preferences.user_id:
            return CompatibilityResult(score=0, factors={}, details={
                'error': 'Cannot match user with themselves'
            })

        # 1. Distance Scoring (25 points)
        distance_score, distance_details = MatchingService._score_distance(
            user1_preferences, user2_preferences, distance_km
        )
        factors['distance'] = distance_score
        details['distance'] = distance_details

        # 2. Budget Compatibility (25 points)
        budget_score, budget_details = MatchingService._score_budget(
            user1_preferences, user2_preferences
        )
        factors['budget'] = budget_score
        details['budget'] = budget_details

        # 3. Lifestyle Compatibility (30 points)
        lifestyle_score, lifestyle_details = MatchingService._score_lifestyle(
            user1_preferences, user2_preferences
        )
        factors['lifestyle'] = lifestyle_score
        details['lifestyle'] = lifestyle_details

        # 4. Food / Dietary Compatibility (10 points)
        food_score, food_details = MatchingService._score_food(
            user1_preferences, user2_preferences
        )
        factors['food'] = food_score
        details['food'] = food_details

        # 5. Age Compatibility (10 points)
        age_score, age_details = MatchingService._score_age(
            user1_profile, user2_profile
        )
        factors['age'] = age_score
        details['age'] = age_details

        total_score = (
            distance_score + budget_score + lifestyle_score + food_score + age_score
        )

        return CompatibilityResult(
            score=min(int(round(total_score)), 100),  # Cap at 100
            factors=factors,
            details=details
        )

    # ------------------------------------------------------------------
    # Distance (25 points)
    # ------------------------------------------------------------------
    @staticmethod
    def _score_distance(
        pref1: Preference,
        pref2: Preference,
        distance_km: Optional[float],
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score GPS distance compatibility (25 points).

        Closer users score higher. Full points at distance == 0, tapering
        linearly down to 40% of points at the edge of the search radius.
        Falls back to a coarse city-match comparison when GPS coordinates
        are unavailable for either user.
        """
        radius_km = pref1.search_radius_km or DEFAULT_SEARCH_RADIUS_KM

        resolved_distance = distance_km
        if resolved_distance is None and pref1.has_coordinates and pref2.has_coordinates:
            resolved_distance = DistanceService.haversine_distance_km(
                pref1.latitude, pref1.longitude, pref2.latitude, pref2.longitude
            )

        if resolved_distance is None:
            # No GPS data available for one or both users - fall back to a
            # coarse city-level comparison so the score isn't simply zeroed.
            city1 = (pref1.current_city or pref1.preferred_city or "").strip().lower()
            city2 = (pref2.current_city or pref2.preferred_city or "").strip().lower()

            if city1 and city2 and city1 == city2:
                ratio = 0.6  # Same city, unknown exact distance
                status = 'same_city_no_gps'
            else:
                ratio = 0.2  # Unknown / different city, neutral-low score
                status = 'unknown'

            score = round(WEIGHT_DISTANCE * ratio)
            return score, {
                'status': status,
                'distance_km': None,
                'radius_km': radius_km,
                'gps_available': False,
            }

        if resolved_distance > radius_km:
            # Defensive: caller is expected to have already filtered
            # candidates outside the radius, but never award points for an
            # out-of-range candidate if this is called directly.
            return 0, {
                'status': 'out_of_range',
                'distance_km': resolved_distance,
                'radius_km': radius_km,
                'gps_available': True,
            }

        proximity_ratio = 1 - (resolved_distance / radius_km) if radius_km > 0 else 1.0
        ratio = 0.4 + 0.6 * proximity_ratio
        score = round(WEIGHT_DISTANCE * min(max(ratio, 0.0), 1.0))

        return score, {
            'status': 'within_radius',
            'distance_km': resolved_distance,
            'radius_km': radius_km,
            'gps_available': True,
        }

    # ------------------------------------------------------------------
    # Budget (25 points)
    # ------------------------------------------------------------------
    @staticmethod
    def _score_budget(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score budget compatibility (25 points).

        Two budgets are compatible if they have significant overlap.
        """
        details = {
            'user1_range': f"{pref1.min_rent_budget or 0}-{pref1.max_rent_budget or 0}",
            'user2_range': f"{pref2.min_rent_budget or 0}-{pref2.max_rent_budget or 0}",
            'overlap': 0
        }

        min1, max1 = pref1.min_rent_budget or 0, pref1.max_rent_budget or 0
        min2, max2 = pref2.min_rent_budget or 0, pref2.max_rent_budget or 0

        # Skip if both have no budget specified - neutral score
        if max1 == 0 and max2 == 0:
            return round(WEIGHT_BUDGET * 0.5), details

        overlap_low = max(min1, min2)
        overlap_high = min(max1, max2)

        if overlap_low <= overlap_high and max1 > 0 and max2 > 0:
            overlap_range = overlap_high - overlap_low

            if overlap_range > 0:
                range1 = max1 - min1 if max1 > min1 else 1
                range2 = max2 - min2 if max2 > min2 else 1

                overlap_pct1 = min(overlap_range / range1, 1.0)
                overlap_pct2 = min(overlap_range / range2, 1.0)

                avg_overlap = (overlap_pct1 + overlap_pct2) / 2
                score = round(WEIGHT_BUDGET * avg_overlap)
                details['overlap'] = overlap_range
                details['overlap_percentage'] = int(avg_overlap * 100)
            else:
                # Budgets touch but don't overlap
                score = round(WEIGHT_BUDGET * 0.25)
        else:
            score = 0

        return score, details

    # ------------------------------------------------------------------
    # Lifestyle (30 points = smoking 8 + drinking 8 + sleep 8 + cleanliness 6)
    # ------------------------------------------------------------------
    @staticmethod
    def _score_lifestyle(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """Score lifestyle compatibility (30 points)."""
        details: Dict[str, Any] = {}

        smoking_score, smoking_details = MatchingService._score_preference_match(
            pref1.smoking_preference,
            pref2.smoking_preference,
            max_points=LIFESTYLE_WEIGHT_SMOKING,
            compatible_pairs=[
                ('no_preference', 'non_smoker'),
                ('no_preference', 'smoker'),
                ('no_preference', 'occasional'),
            ]
        )
        details['smoking'] = smoking_details

        drinking_score, drinking_details = MatchingService._score_preference_match(
            pref1.drinking_preference,
            pref2.drinking_preference,
            max_points=LIFESTYLE_WEIGHT_DRINKING,
            compatible_pairs=[
                ('no_preference', 'non_drinker'),
                ('no_preference', 'social_drinker'),
                ('no_preference', 'regular_drinker'),
            ]
        )
        details['drinking'] = drinking_details

        sleep_score, sleep_details = MatchingService._score_sleep_compatibility(
            pref1.sleep_schedule, pref2.sleep_schedule
        )
        details['sleep'] = sleep_details

        cleanliness_score, cleanliness_details = MatchingService._score_cleanliness(
            pref1, pref2
        )
        details['cleanliness'] = cleanliness_details

        total = smoking_score + drinking_score + sleep_score + cleanliness_score
        return round(total), details

    @staticmethod
    def _score_preference_match(
        pref1: Optional[str],
        pref2: Optional[str],
        max_points: int,
        compatible_pairs: List[Tuple[str, str]]
    ) -> Tuple[float, Dict[str, Any]]:
        """
        Generic preference matching, scaled to max_points.

        - Perfect match: 100% of max_points
        - Compatible pair: 80% of max_points
        - Unknown (one or both unset): 50% of max_points
        - Mismatch: 30% of max_points
        """
        if not pref1 or not pref2:
            return max_points * 0.5, {'status': 'unknown', 'reason': 'One or both preferences not set'}

        if pref1 == pref2:
            return max_points * 1.0, {'status': 'perfect_match', 'value': pref1}

        for pair in compatible_pairs:
            if (pref1, pref2) == pair or (pref2, pref1) == pair:
                return max_points * 0.8, {'status': 'compatible', 'user1': pref1, 'user2': pref2}

        return max_points * 0.3, {'status': 'mismatch', 'user1': pref1, 'user2': pref2}

    @staticmethod
    def _score_sleep_compatibility(
        pref1: Optional[str],
        pref2: Optional[str]
    ) -> Tuple[float, Dict[str, Any]]:
        """Score sleep schedule compatibility, scaled to LIFESTYLE_WEIGHT_SLEEP."""
        max_points = LIFESTYLE_WEIGHT_SLEEP

        if not pref1 or not pref2:
            return max_points * 0.5, {'status': 'unknown'}

        if pref1 == pref2:
            return max_points * 1.0, {'status': 'perfect_match', 'value': pref1}

        if pref1 == 'flexible' or pref2 == 'flexible':
            return max_points * 0.8, {'status': 'compatible', 'reason': 'One is flexible'}

        if {pref1, pref2} == {'early_bird', 'night_owl'}:
            return max_points * 0.4, {'status': 'challenging', 'reason': 'Opposite schedules'}

        return max_points * 0.6, {'status': 'acceptable', 'user1': pref1, 'user2': pref2}

    @staticmethod
    def _score_cleanliness(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[float, Dict[str, Any]]:
        """Score cleanliness compatibility, scaled to LIFESTYLE_WEIGHT_CLEANLINESS."""
        max_points = LIFESTYLE_WEIGHT_CLEANLINESS

        details = {
            'user1_level': pref1.cleanliness_level or 3,
            'user2_level': pref2.cleanliness_level or 3,
        }

        level1 = pref1.cleanliness_level or 3
        level2 = pref2.cleanliness_level or 3

        diff = abs(level1 - level2)
        details['difference'] = diff

        ratio = max(0.0, 1 - (diff * 0.25))
        return max_points * ratio, details

    # ------------------------------------------------------------------
    # Food / Dietary (10 points)
    # ------------------------------------------------------------------
    @staticmethod
    def _score_food(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score dietary compatibility (10 points).

        'any' is compatible with everything. Vegetarians/vegans need
        compatible roommates.
        """
        dietary1, dietary2 = pref1.dietary_preference, pref2.dietary_preference

        if not dietary1 or not dietary2:
            return round(WEIGHT_FOOD * 0.6), {'status': 'unknown'}

        if dietary1 == dietary2:
            return round(WEIGHT_FOOD * 1.0), {'status': 'perfect_match', 'value': dietary1}

        if dietary1 == 'any' or dietary2 == 'any':
            return round(WEIGHT_FOOD * 0.8), {'status': 'compatible', 'reason': 'One has no preference'}

        veg_prefs = {'vegetarian', 'vegan'}
        if dietary1 in veg_prefs and dietary2 in veg_prefs:
            return round(WEIGHT_FOOD * 0.8), {'status': 'compatible', 'reason': 'Both plant-based'}

        if dietary1 == 'non_vegetarian' or dietary2 == 'non_vegetarian':
            if dietary1 in veg_prefs or dietary2 in veg_prefs:
                return round(WEIGHT_FOOD * 0.2), {'status': 'conflict', 'reason': 'Dietary restrictions may conflict'}

        return round(WEIGHT_FOOD * 0.4), {'status': 'acceptable', 'user1': dietary1, 'user2': dietary2}

    # ------------------------------------------------------------------
    # Age (10 points)
    # ------------------------------------------------------------------
    @staticmethod
    def _score_age(
        profile1: User,
        profile2: User
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score age compatibility (10 points).

        Smaller age gaps score higher. Neutral score if either user hasn't
        provided a date of birth.
        """
        age1 = profile1.age
        age2 = profile2.age

        if age1 is None or age2 is None:
            return round(WEIGHT_AGE * 0.5), {'status': 'unknown', 'reason': 'Date of birth not set for one or both users'}

        diff = abs(age1 - age2)

        if diff <= 1:
            ratio = 1.0
        elif diff <= 3:
            ratio = 0.8
        elif diff <= 6:
            ratio = 0.6
        elif diff <= 10:
            ratio = 0.3
        else:
            ratio = 0.1

        return round(WEIGHT_AGE * ratio), {'status': 'scored', 'age_difference': diff, 'user1_age': age1, 'user2_age': age2}

    # ------------------------------------------------------------------
    # Human-readable summary
    # ------------------------------------------------------------------
    @staticmethod
    def get_compatibility_factors(result: CompatibilityResult) -> List[str]:
        """
        Get human-readable compatibility factors.

        Returns a list of strengths and concerns for the match.
        """
        factors = []
        details = result.details

        # Distance factors
        distance_details = details.get('distance', {})
        if distance_details.get('status') == 'within_radius':
            factors.append(f"✓ {distance_details.get('distance_km')} km away")
        elif distance_details.get('status') == 'same_city_no_gps':
            factors.append("~ Same city (exact distance unknown)")
        elif distance_details.get('status') == 'out_of_range':
            factors.append("⚠ Outside your search radius")

        # Budget factors
        if details.get('budget', {}).get('overlap_percentage', 0) > 50:
            factors.append("✓ Good budget overlap")
        elif details.get('budget', {}).get('overlap_percentage', 0) > 0:
            factors.append("~ Some budget overlap")
        else:
            factors.append("⚠ Budget ranges don't overlap")

        # Lifestyle factors
        lifestyle = details.get('lifestyle', {})
        if lifestyle.get('smoking', {}).get('status') == 'perfect_match':
            factors.append("✓ Compatible smoking preferences")
        if lifestyle.get('drinking', {}).get('status') == 'perfect_match':
            factors.append("✓ Compatible drinking preferences")
        if lifestyle.get('sleep', {}).get('status') in ['perfect_match', 'compatible']:
            factors.append("✓ Compatible sleep schedules")

        cleanliness_diff = lifestyle.get('cleanliness', {}).get('difference', 0)
        if cleanliness_diff == 0:
            factors.append("✓ Same cleanliness expectations")
        elif cleanliness_diff <= 1:
            factors.append("✓ Similar cleanliness expectations")
        elif cleanliness_diff >= 3:
            factors.append("⚠ Different cleanliness expectations - may cause conflict")

        # Food factors
        food_status = details.get('food', {}).get('status')
        if food_status in ['perfect_match', 'compatible']:
            factors.append("✓ Compatible dietary preferences")
        elif food_status == 'conflict':
            factors.append("⚠ Dietary preferences may conflict")

        # Age factors
        age_details = details.get('age', {})
        if age_details.get('status') == 'scored':
            diff = age_details.get('age_difference', 0)
            if diff <= 3:
                factors.append("✓ Similar age group")

        return factors


# Convenience function
def calculate_compatibility(
    user1_pref: Preference,
    user1_profile: User,
    user2_pref: Preference,
    user2_profile: User,
    distance_km: Optional[float] = None,
) -> CompatibilityResult:
    """Convenience function for compatibility calculation."""
    return MatchingService.calculate_compatibility_score(
        user1_pref, user1_profile, user2_pref, user2_profile, distance_km=distance_km
    )