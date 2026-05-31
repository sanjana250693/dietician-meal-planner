import { getNutrient, USDA_NUTRIENT_MAP, type USDAFood } from "@/api/usda";

import { dietaryConstraints } from "@/data/constraints";
import type { MergedNutrient } from "@/routes/meal-summary/constraint-thresholds-card";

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
	type ConstraintValue = { max?: number; min?: number; unit?: string };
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

	for (const allergyKey of allergyKeys) {
		const allergy = dietaryConstraints.allergies[allergyKey];

		if (!allergy) continue;

		for (const term of allergy.exclude_terms) {
			if (searchText.includes(term.toLowerCase())) {
				return {
					blocked: true,
					reason: `Contains ${term}`,
				};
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
