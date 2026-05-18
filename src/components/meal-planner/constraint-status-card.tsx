import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { DietaryConstraint } from "@/components/meal-planner/active-constraints-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

type ConstraintStatusCardProps = {
	constraints: DietaryConstraint[];
	totals: NutrientTotals;
};

const CONSTRAINT_LABELS: Record<string, string> = {
	type_2_diabetes: "Type 2 Diabetes",
	ckd_stage_3: "Stage 3 CKD",
	ckd_stage_4: "Stage 4 CKD",
	ckd_stage_5: "Stage 5 CKD",
	low_sodium: "Low Sodium",
	low_fat: "Low Fat",
	high_protein: "High Protein",
};

// Only these keys have nutrient thresholds — allergies are excluded
const NUTRITION_KEYS = new Set(Object.keys(CONSTRAINT_LABELS));

function getLabel(key: string): string {
	return (
		CONSTRAINT_LABELS[key] ??
		key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
	);
}

function evaluateConstraints(
	constraints: DietaryConstraint[],
	totals: NutrientTotals,
): ConstraintResult[] {
	// Only evaluate nutrition constraints — skip allergies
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

export function ConstraintStatusCard({
	constraints,
	totals,
}: ConstraintStatusCardProps) {
	const nutritionConstraints = constraints.filter((c) => NUTRITION_KEYS.has(c));

	if (nutritionConstraints.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Constraint Status</CardTitle>
				</CardHeader>
				<CardContent>
					<p className="text-sm text-muted-foreground text-center py-6">
						No nutrition constraints to evaluate.
					</p>
				</CardContent>
			</Card>
		);
	}

	const results = evaluateConstraints(constraints, totals);
	const violations = results.filter((r) => !r.met);
	const allMet = violations.length === 0;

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
								{violations.length} constraint
								{violations.length > 1 ? "s" : ""} not met
							</span>
						</>
					)}
				</div>

				{/* Only show violation rows */}
				{violations.length > 0 && (
					<div className="space-y-2">
						{violations.map((result) => (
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
			</CardContent>
		</Card>
	);
}
