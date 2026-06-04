import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { DietaryConstraint } from "@/components/meal-planner/active-constraints-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dietaryConstraints } from "@/data/constraints";
import type { MealPlan } from "@/routes/meal-planner/index";

type NutrientTotals = {
	calories_kcal: number;
	carbs_g: number;
	protein_g: number;
	fat_g: number;
	potassium_mg: number;
	sodium_mg: number;
	phosphorus_mg: number;
	fiber_g: number;
};

type ConstraintResult = {
	label: string;
	met: boolean;
	detail: string;
};

type AllergyViolation = {
	allergyLabel: string;
	foodName: string;
	meal: string;
};

type ConstraintStatusCardProps = {
	constraints: DietaryConstraint[];
	totals: NutrientTotals;
	meals: MealPlan;
};

const NUTRITION_KEYS = new Set([
	"type_2_diabetes",
	"ckd_stage_3",
	"ckd_stage_4",
	"ckd_stage_5",
	"low_sodium",
	"low_fat",
	"high_protein",
]);

function getLabel(key: string): string {
	const LABELS: Record<string, string> = {
		type_2_diabetes: "Type 2 Diabetes",
		ckd_stage_3: "Stage 3 CKD",
		ckd_stage_4: "Stage 4 CKD",
		ckd_stage_5: "Stage 5 CKD",
		low_sodium: "Low Sodium",
		low_fat: "Low Fat",
		high_protein: "High Protein",
	};
	return (
		LABELS[key] ??
		key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
	);
}

function evaluateNutritionConstraints(
	constraints: DietaryConstraint[],
	totals: NutrientTotals,
): ConstraintResult[] {
	return constraints
		.filter((c) => NUTRITION_KEYS.has(c))
		.map((constraint) => {
			const label = getLabel(constraint);

			if (constraint === "type_2_diabetes") {
				const met = totals.carbs_g <= 130;
				return {
					label,
					met,
					detail: met
						? `Carbs ${totals.carbs_g.toFixed(1)}g ≤ 130g`
						: `Carbs ${totals.carbs_g.toFixed(1)}g exceeds 130g limit`,
				};
			}

			if (constraint.startsWith("ckd_")) {
				const kMet = totals.potassium_mg <= 2000;
				const pMet = totals.phosphorus_mg <= 800;
				const met = kMet && pMet;
				return {
					label,
					met,
					detail: met
						? "Potassium and phosphorus within limits"
						: [
								!kMet &&
									`Potassium ${Math.round(totals.potassium_mg)}mg > 2000mg`,
								!pMet &&
									`Phosphorus ${Math.round(totals.phosphorus_mg)}mg > 800mg`,
							]
								.filter(Boolean)
								.join("; "),
				};
			}

			if (constraint === "low_sodium") {
				const met = totals.sodium_mg <= 1500;
				return {
					label,
					met,
					detail: met
						? `Sodium ${Math.round(totals.sodium_mg)}mg ≤ 1500mg`
						: `Sodium ${Math.round(totals.sodium_mg)}mg exceeds 1500mg limit`,
				};
			}

			if (constraint === "low_fat") {
				const met = totals.fat_g <= 50;
				return {
					label,
					met,
					detail: met
						? `Fat ${totals.fat_g.toFixed(1)}g ≤ 50g`
						: `Fat ${totals.fat_g.toFixed(1)}g exceeds 50g limit`,
				};
			}

			if (constraint === "high_protein") {
				const met = totals.protein_g >= 80;
				return {
					label,
					met,
					detail: met
						? `Protein ${totals.protein_g.toFixed(1)}g ≥ 80g`
						: `Protein ${totals.protein_g.toFixed(1)}g below 80g target`,
				};
			}

			return { label, met: true, detail: "" };
		});
}

function evaluateAllergyViolations(
	constraints: DietaryConstraint[],
	meals: MealPlan,
): AllergyViolation[] {
	// Allergy keys are anything NOT in NUTRITION_KEYS
	const allergyKeys = constraints.filter((c) => !NUTRITION_KEYS.has(c));
	const violations: AllergyViolation[] = [];

	for (const allergyKey of allergyKeys) {
		const allergy =
			dietaryConstraints.allergies[
				allergyKey as keyof typeof dietaryConstraints.allergies
			];
		if (!allergy) continue;

		const allergyLabel = getLabel(allergyKey);

		for (const [mealName, items] of Object.entries(meals)) {
			for (const item of items) {
				const searchText = item.food.name.toLowerCase();
				const foodCategory = item.food.foodCategory ?? "";
				const hasCategoryInfo = foodCategory.trim().length > 0;

				const isInSafeCategory =
					hasCategoryInfo &&
					"safe_categories" in allergy &&
					Array.isArray(allergy.safe_categories) &&
					allergy.safe_categories.some((cat: string) =>
						foodCategory.toLowerCase().includes(cat.toLowerCase()),
					);

				const useAggressiveMatch = hasCategoryInfo && !isInSafeCategory;

				for (const term of allergy.exclude_terms) {
					const termLower = term.toLowerCase();
					let matched = false;

					if (useAggressiveMatch) {
						// Known unsafe category — aggressive substring
						matched = searchText.includes(termLower);
					} else {
						// Safe category OR unknown — strict word boundary only
						const pattern = new RegExp(`\\b${termLower}\\b`, "i");
						matched = pattern.test(searchText);
					}

					if (matched) {
						violations.push({
							allergyLabel,
							foodName: item.food.name,
							meal: mealName,
						});
						break;
					}
				}
			}
		}
	}

	return violations;
}

export function ConstraintStatusCard({
	constraints,
	totals,
	meals,
}: ConstraintStatusCardProps) {
	const nutritionResults = evaluateNutritionConstraints(constraints, totals);
	const allergyViolations = evaluateAllergyViolations(constraints, meals);

	const nutritionViolations = nutritionResults.filter((r) => !r.met);
	const totalViolations = nutritionViolations.length + allergyViolations.length;
	const allMet = totalViolations === 0;

	if (
		nutritionResults.length === 0 &&
		constraints.filter((c) => !NUTRITION_KEYS.has(c)).length === 0
	) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Constraint Status</CardTitle>
				</CardHeader>
				<CardContent>
					<p className="text-sm text-muted-foreground text-center py-6">
						No constraints to evaluate.
					</p>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Constraint Status</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				{/* Summary banner */}
				<div
					className={`flex flex-col items-center justify-center py-4 rounded-lg gap-1 ${
						allMet ? "text-green-600" : "text-destructive"
					}`}
				>
					{allMet ? (
						<>
							<CheckCircle2 className="h-10 w-10" strokeWidth={1.5} />
							<span className="font-semibold text-sm">All constraints met</span>
						</>
					) : (
						<>
							<XCircle className="h-10 w-10" strokeWidth={1.5} />
							<span className="font-semibold text-sm">
								{totalViolations} constraint
								{totalViolations > 1 ? "s" : ""} not met
							</span>
						</>
					)}
				</div>

				{/* Nutrition violations */}
				{nutritionViolations.length > 0 && (
					<div className="space-y-2">
						{nutritionViolations.map((result) => (
							<div
								key={result.label}
								className="flex items-start gap-2 p-2 rounded-md text-sm bg-destructive/5"
							>
								<AlertTriangle className="h-4 w-4 mt-0.5 text-destructive shrink-0" />
								<div>
									<span className="font-medium">{result.label}</span>
									{result.detail && (
										<p className="text-xs text-muted-foreground mt-0.5">
											{result.detail}
										</p>
									)}
								</div>
							</div>
						))}
					</div>
				)}

				{/* Allergy violations */}
				{allergyViolations.length > 0 && (
					<div className="space-y-2">
						{allergyViolations.map((v) => (
							<div
								key={`${v.allergyLabel}-${v.foodName}-${v.meal}`}
								className="flex items-start gap-2 p-2 rounded-md text-sm bg-amber-50 border border-amber-200"
							>
								<AlertTriangle className="h-4 w-4 mt-0.5 text-amber-600 shrink-0" />
								<div>
									<span className="font-medium text-amber-800">
										{v.allergyLabel} — allergen detected
									</span>
									<p className="text-xs text-amber-700 mt-0.5">
										{v.foodName} in {v.meal}
									</p>
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
