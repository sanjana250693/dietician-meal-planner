import { getNutrient, USDA_NUTRIENT_MAP, type USDAFood } from "@/api/usda";
import type { MergedNutrient } from "@/components/meal-summary/constraint-thresholds-card";
import { dietaryConstraints } from "@/data/constraints";

export type PatientProfile = {
	conditions: string[];
	allergies: Array<keyof typeof dietaryConstraints.allergies>;
	weightKg?: number;
};

export type FoodEvaluation = {
	status: "safe" | "warning" | "blocked";
	warnings: string[];
	reasons: string[];
};

export function mergePatientConstraints(conditionKeys: string[]) {
	const merged: Record<string, MergedNutrient> = {};

	for (const key of conditionKeys) {
		const condition =
			dietaryConstraints.conditions?.[
				key as keyof typeof dietaryConstraints.conditions
			];

		if (!condition) continue;

		for (const [constraintKey, value] of Object.entries(
			condition.constraints,
		)) {
			if (!merged[constraintKey]) {
				merged[constraintKey] = {
					min: 0,
					max: Infinity,
					value: 0,
					...value,
				};
				continue;
			}

			// stricter max wins
			if (
				"max" in value &&
				value.max !== undefined &&
				(merged[constraintKey].max === undefined ||
					value.max < merged[constraintKey].max)
			) {
				merged[constraintKey].max = value.max;
			}

			// stricter min wins
			if (
				"min" in value &&
				value.min !== undefined &&
				(merged[constraintKey].min === undefined ||
					value.min > merged[constraintKey].min)
			) {
				merged[constraintKey].min = value.min;
			}
		}
	}

	return merged;
}

export function violatesAllergy(
	food: USDAFood,
	allergyKeys: Array<keyof typeof dietaryConstraints.allergies>,
) {
	const searchText = `
		${food.description}
		${food.brandName ?? ""}
	`.toLowerCase();

	const foodCategory = food.foodCategory ?? "";

	for (const allergyKey of allergyKeys) {
		const allergy = dietaryConstraints.allergies[allergyKey];

		if (!allergy) continue;

		const hasCategoryInfo = foodCategory.trim().length > 0;

		const isInSafeCategory =
			hasCategoryInfo &&
			"safe_categories" in allergy &&
			Array.isArray(allergy.safe_categories) &&
			allergy.safe_categories.some((cat: string) =>
				foodCategory.toLowerCase().includes(cat.toLowerCase()),
			);

		// Only use aggressive substring when category is known AND not safe
		// If category is missing, default to word boundary to avoid false positives
		const useAggressiveMatch = hasCategoryInfo && !isInSafeCategory;

		for (const term of allergy.exclude_terms) {
			const termLower = term.toLowerCase();

			if (useAggressiveMatch) {
				// Known unsafe category — aggressive substring match
				// catches "egg" inside "eggnog", compound terms in baked goods etc.
				if (searchText.includes(termLower)) {
					return { blocked: true, reason: `Contains ${term}` };
				}
			} else {
				// Safe category OR unknown category — strict word boundary only
				// prevents "eggplant" being blocked for egg allergy
				const pattern = new RegExp(`\\b${termLower}\\b`, "i");
				if (pattern.test(searchText)) {
					return { blocked: true, reason: `Contains ${term}` };
				}
			}
		}
	}

	return {
		blocked: false,
	};
}

export function evaluateFood(
	food: USDAFood,
	patient: PatientProfile,
): FoodEvaluation {
	const mergedConstraints = mergePatientConstraints(patient.conditions);

	const allergyCheck = violatesAllergy(food, patient.allergies);

	if (allergyCheck.blocked) {
		return {
			status: "blocked",
			warnings: [],
			reasons: [allergyCheck.reason ?? "Contains allergen"],
		};
	}

	const warnings: string[] = [];
	const reasons: string[] = [];

	// sodium
	const sodium = getNutrient(food, USDA_NUTRIENT_MAP.sodium);

	if (
		mergedConstraints.sodium_mg_per_day?.max &&
		sodium > mergedConstraints.sodium_mg_per_day.max * 0.3
	) {
		warnings.push(`High sodium (${sodium.toFixed(0)}mg)`);
	}

	// carbs
	const carbs = getNutrient(food, USDA_NUTRIENT_MAP.carbs);

	if (
		mergedConstraints.carbs_g_per_meal?.max &&
		carbs > mergedConstraints.carbs_g_per_meal.max
	) {
		warnings.push(`High carbs (${carbs.toFixed(1)}g)`);
	}

	// potassium
	const potassium = getNutrient(food, USDA_NUTRIENT_MAP.potassium);

	if (
		mergedConstraints.potassium_mg_per_day?.max &&
		potassium > mergedConstraints.potassium_mg_per_day.max * 0.25
	) {
		warnings.push(`High potassium (${potassium.toFixed(0)}mg)`);
	}

	return {
		status: warnings.length > 0 ? "warning" : "safe",

		warnings,
		reasons,
	};
}
