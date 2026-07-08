"""
Matching Service for Roommate Compatibility Scoring.

This service implements a compatibility algorithm that scores potential roommate matches
based on various lifestyle and accommodation preferences.

Scoring Breakdown (100 points total):
- Location: 25 points (city + preferred areas overlap)
- Budget: 20 points (budget range compatibility)
- Habits: 35 points (smoking, drinking, dietary, sleep schedule)
- Cleanliness: 20 points (cleanliness level difference)
"""

from typing import Optional, Tuple, List, Dict, Any
from dataclasses import dataclass

from app.models.preference import Preference
from app.models.user import User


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
        user2_profile: User
    ) -> CompatibilityResult:
        """
        Calculate compatibility score between two users.

        Returns a score from 0-100 with detailed breakdown.

        Args:
            user1_preferences: First user's preferences
            user1_profile: First user's profile data
            user2_preferences: Second user's preferences
            user2_profile: Second user's profile data

        Returns:
            CompatibilityResult with score and detailed breakdown
        """
        total_score = 0
        factors = {}
        details = {}

        # Skip if users are the same
        if user1_preferences.user_id == user2_preferences.user_id:
            return CompatibilityResult(score=0, factors={}, details={
                'error': 'Cannot match user with themselves'
            })

        # Skip if both users have rooms already (cannot share a roommate connection if both have rooms)
        if getattr(user1_preferences, 'user_type', None) == 'have_room' and getattr(user2_preferences, 'user_type', None) == 'have_room':
            return CompatibilityResult(score=0, factors={}, details={
                'error': 'Both users already have their own rooms'
            })

        # 1. Location Scoring (25 points)
        location_score, location_details = MatchingService._score_location(
            user1_preferences, user2_preferences
        )
        total_score += location_score
        factors['location'] = location_score
        details['location'] = location_details

        # 2. Budget Compatibility (20 points)
        budget_score, budget_details = MatchingService._score_budget(
            user1_preferences, user2_preferences
        )
        total_score += budget_score
        factors['budget'] = budget_score
        details['budget'] = budget_details

        # 3. Habit Compatibility (35 points)
        habit_score, habit_details = MatchingService._score_habits(
            user1_preferences, user2_preferences
        )
        total_score += habit_score
        factors['habits'] = habit_score
        details['habits'] = habit_details

        # 4. Cleanliness Matching (20 points)
        cleanliness_score, cleanliness_details = MatchingService._score_cleanliness(
            user1_preferences, user2_preferences
        )
        total_score += cleanliness_score
        factors['cleanliness'] = cleanliness_score
        details['cleanliness'] = cleanliness_details

        return CompatibilityResult(
            score=min(total_score, 100),  # Cap at 100
            factors=factors,
            details=details
        )

    @staticmethod
    def _score_location(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score location compatibility (25 points).

        - Same city: 15 points
        - Overlapping preferred areas: 10 points
        """
        score = 0
        details = {
            'same_city': pref1.preferred_city == pref2.preferred_city,
            'area_overlap': []
        }

        # Check city match
        if pref1.preferred_city and pref2.preferred_city:
            if pref1.preferred_city.lower() == pref2.preferred_city.lower():
                score += 15
                details['city_match'] = True

        # Check area overlap
        if pref1.preferred_areas_list and pref2.preferred_areas_list:
            areas1 = set(area.lower() for area in pref1.preferred_areas_list)
            areas2 = set(area.lower() for area in pref2.preferred_areas_list)
            overlap = areas1 & areas2

            if overlap:
                overlap_points = min(len(overlap) * 5, 10)
                score += overlap_points
                details['area_overlap'] = list(overlap)
                details['area_points'] = overlap_points

        return score, details

    @staticmethod
    def _score_budget(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score budget compatibility (20 points).

        Two budgets are compatible if they have significant overlap.
        """
        score = 0
        details = {
            'user1_range': f"{pref1.min_rent_budget or 0}-{pref1.max_rent_budget or 0}",
            'user2_range': f"{pref2.min_rent_budget or 0}-{pref2.max_rent_budget or 0}",
            'overlap': 0
        }

        # Get budget ranges
        min1, max1 = pref1.min_rent_budget or 0, pref1.max_rent_budget or 0
        min2, max2 = pref2.min_rent_budget or 0, pref2.max_rent_budget or 0

        # Skip if both have no budget specified
        if max1 == 0 and max2 == 0:
            return 10, details  # Neutral score

        # Calculate overlap
        overlap_low = max(min1, min2)
        overlap_high = min(max1, max2)

        if overlap_low <= overlap_high and max1 > 0 and max2 > 0:
            # There is overlap
            overlap_range = overlap_high - overlap_low

            # More overlap = higher score
            if overlap_range > 0:
                # Calculate percentage of overlap for each user's range
                range1 = max1 - min1 if max1 > min1 else 1
                range2 = max2 - min2 if max2 > min2 else 1

                overlap_pct1 = min(overlap_range / range1, 1.0)
                overlap_pct2 = min(overlap_range / range2, 1.0)

                # Average overlap percentage
                avg_overlap = (overlap_pct1 + overlap_pct2) / 2
                score = int(avg_overlap * 20)
                details['overlap'] = overlap_range
                details['overlap_percentage'] = int(avg_overlap * 100)
            else:
                # Budgets touch but don't overlap
                score = 5
        else:
            # No overlap
            score = 0

        return score, details

    @staticmethod
    def _score_habits(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score habit compatibility (35 points).

        - Smoking: 10 points
        - Drinking: 10 points
        - Dietary: 5 points
        - Sleep schedule: 10 points
        """
        score = 0
        details = {}

        # Smoking compatibility (10 points)
        smoking_score, smoking_details = MatchingService._score_preference_match(
            pref1.smoking_preference,
            pref2.smoking_preference,
            compatible_pairs=[
                ('non_smoker', 'non_smoker'),
                ('smoker', 'smoker'),
                ('occasional', 'occasional'),
                ('no_preference', 'non_smoker'),
                ('no_preference', 'smoker'),
                ('no_preference', 'occasional'),
                ('non_smoker', 'no_preference'),
                ('smoker', 'no_preference'),
                ('occasional', 'no_preference'),
            ]
        )
        score += smoking_score
        details['smoking'] = smoking_details

        # Drinking compatibility (10 points)
        drinking_score, drinking_details = MatchingService._score_preference_match(
            pref1.drinking_preference,
            pref2.drinking_preference,
            compatible_pairs=[
                ('non_drinker', 'non_drinker'),
                ('social_drinker', 'social_drinker'),
                ('regular_drinker', 'regular_drinker'),
                ('no_preference', 'non_drinker'),
                ('no_preference', 'social_drinker'),
                ('no_preference', 'regular_drinker'),
                ('non_drinker', 'no_preference'),
                ('social_drinker', 'no_preference'),
                ('regular_drinker', 'no_preference'),
            ]
        )
        score += drinking_score
        details['drinking'] = drinking_details

        # Dietary compatibility (5 points)
        dietary_score, dietary_details = MatchingService._score_dietary_compatibility(
            pref1.dietary_preference,
            pref2.dietary_preference
        )
        score += dietary_score
        details['dietary'] = dietary_details

        # Sleep schedule compatibility (10 points)
        sleep_score, sleep_details = MatchingService._score_sleep_compatibility(
            pref1.sleep_schedule,
            pref2.sleep_schedule
        )
        score += sleep_score
        details['sleep'] = sleep_details

        return score, details

    @staticmethod
    def _score_cleanliness(
        pref1: Preference,
        pref2: Preference
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score cleanliness compatibility (20 points).

        Closer cleanliness levels = higher score.
        """
        details = {
            'user1_level': pref1.cleanliness_level or 3,
            'user2_level': pref2.cleanliness_level or 3,
            'difference': 0
        }

        level1 = pref1.cleanliness_level or 3
        level2 = pref2.cleanliness_level or 3

        # Calculate difference (0-4)
        diff = abs(level1 - level2)
        details['difference'] = diff

        # Score based on difference
        # Same level = 20 points
        # 1 level apart = 15 points
        # 2 levels apart = 10 points
        # 3 levels apart = 5 points
        # 4 levels apart = 0 points
        score = max(0, 20 - (diff * 5))

        return score, details

    @staticmethod
    def _score_preference_match(
        pref1: Optional[str],
        pref2: Optional[str],
        compatible_pairs: List[Tuple[str, str]]
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Generic preference matching.

        Returns score and details for a preference pair.
        """
        if not pref1 or not pref2:
            return 5, {'status': 'unknown', 'reason': 'One or both preferences not set'}

        if pref1 == pref2:
            return 10, {'status': 'perfect_match', 'value': pref1}

        # Check if compatible pair
        for pair in compatible_pairs:
            if (pref1, pref2) == pair or (pref2, pref1) == pair:
                return 8, {'status': 'compatible', 'user1': pref1, 'user2': pref2}

        return 3, {'status': 'mismatch', 'user1': pref1, 'user2': pref2}

    @staticmethod
    def _score_dietary_compatibility(
        pref1: Optional[str],
        pref2: Optional[str]
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score dietary compatibility (5 points).

        'any' is compatible with everything.
        Vegetarians/vegans need compatible roommates.
        """
        if not pref1 or not pref2:
            return 3, {'status': 'unknown'}

        if pref1 == pref2:
            return 5, {'status': 'perfect_match', 'value': pref1}

        # 'any' is compatible with everything
        if pref1 == 'any' or pref2 == 'any':
            return 4, {'status': 'compatible', 'reason': 'One has no preference'}

        # Vegetarian and vegan can live together
        veg_prefs = {'vegetarian', 'vegan'}
        if pref1 in veg_prefs and pref2 in veg_prefs:
            return 4, {'status': 'compatible', 'reason': 'Both plant-based'}

        # Non-vegetarian with veggie/vegan = low compatibility
        if pref1 == 'non_vegetarian' or pref2 == 'non_vegetarian':
            if pref1 in veg_prefs or pref2 in veg_prefs:
                return 1, {'status': 'conflict', 'reason': 'Dietary restrictions may conflict'}

        return 2, {'status': 'acceptable', 'user1': pref1, 'user2': pref2}

    @staticmethod
    def _score_sleep_compatibility(
        pref1: Optional[str],
        pref2: Optional[str]
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Score sleep schedule compatibility (10 points).

        Flexible works with everyone.
        Early bird + night owl = lower score.
        """
        if not pref1 or not pref2:
            return 5, {'status': 'unknown'}

        if pref1 == pref2:
            return 10, {'status': 'perfect_match', 'value': pref1}

        # Flexible works with everyone
        if pref1 == 'flexible' or pref2 == 'flexible':
            return 8, {'status': 'compatible', 'reason': 'One is flexible'}

        # Early bird + night owl = challenging but workable
        if {pref1, pref2} == {'early_bird', 'night_owl'}:
            return 4, {'status': 'challenging', 'reason': 'Opposite schedules'}

        return 6, {'status': 'acceptable', 'user1': pref1, 'user2': pref2}

    @staticmethod
    def get_compatibility_factors(result: CompatibilityResult) -> List[str]:
        """
        Get human-readable compatibility factors.

        Returns a list of strengths and concerns for the match.
        """
        factors = []
        details = result.details

        # Location factors
        if details.get('location', {}).get('city_match'):
            factors.append("✓ Same city preference")
        if details.get('location', {}).get('area_overlap'):
            areas = details['location']['area_overlap']
            factors.append(f"✓ Both interested in: {', '.join(areas)}")

        # Budget factors
        if details.get('budget', {}).get('overlap_percentage', 0) > 50:
            factors.append("✓ Good budget overlap")
        elif details.get('budget', {}).get('overlap_percentage', 0) > 0:
            factors.append("~ Some budget overlap")
        else:
            factors.append("⚠ Budget ranges don't overlap")

        # Habit factors
        habits = details.get('habits', {})
        if habits.get('smoking', {}).get('status') == 'perfect_match':
            factors.append("✓ Compatible smoking preferences")
        if habits.get('drinking', {}).get('status') == 'perfect_match':
            factors.append("✓ Compatible drinking preferences")
        if habits.get('dietary', {}).get('status') in ['perfect_match', 'compatible']:
            factors.append("✓ Compatible dietary preferences")
        if habits.get('sleep', {}).get('status') in ['perfect_match', 'compatible']:
            factors.append("✓ Compatible sleep schedules")

        # Cleanliness factors
        cleanliness_diff = details.get('cleanliness', {}).get('difference', 0)
        if cleanliness_diff == 0:
            factors.append("✓ Same cleanliness expectations")
        elif cleanliness_diff <= 1:
            factors.append("✓ Similar cleanliness expectations")
        elif cleanliness_diff >= 3:
            factors.append("⚠ Different cleanliness expectations - may cause conflict")

        return factors


# Convenience function
def calculate_compatibility(
    user1_pref: Preference,
    user1_profile: User,
    user2_pref: Preference,
    user2_profile: User
) -> CompatibilityResult:
    """Convenience function for compatibility calculation."""
    return MatchingService.calculate_compatibility_score(
        user1_pref, user1_profile, user2_pref, user2_profile
    )
