import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type DietaryConstraint = string;

const CONSTRAINT_LABELS: Record<string, string> = {
	type_2_diabetes: "Type 2 Diabetes",
	ckd_stage_3: "Stage 3 CKD",
	ckd_stage_4: "Stage 4 CKD",
	ckd_stage_5: "Stage 5 CKD",
	peanut_allergy: "Peanut Allergy",
	celiac_disease: "Celiac Disease",
	low_sodium: "Low Sodium",
	low_fat: "Low Fat",
	high_protein: "High Protein",
	vegetarian: "Vegetarian",
	vegan: "Vegan",
	gluten_free: "Gluten-Free",
};

// Keys that are allergies/dietary preferences — shown in amber
const ALLERGY_KEYS = new Set([
	"peanut_allergy",
	"celiac_disease",
	"gluten_free",
	"vegetarian",
	"vegan",
]);

export function getLabel(key: string): string {
	return (
		CONSTRAINT_LABELS[key] ??
		key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
	);
}

type ActiveConstraintsCardProps = {
	constraints: DietaryConstraint[];
};

export function ActiveConstraintsCard({
	constraints,
}: ActiveConstraintsCardProps) {
	const conditions = constraints.filter((c) => !ALLERGY_KEYS.has(c));
	const allergies = constraints.filter((c) => ALLERGY_KEYS.has(c));

	return (
		<Card>
			<CardHeader>
				<CardTitle>Active Constraints</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				{constraints.length === 0 ? (
					<p className="text-sm text-muted-foreground">
						No active constraints. Add dietary constraints to track compliance.
					</p>
				) : (
					<>
						{/* Conditions — gray badges */}
						{conditions.length > 0 && (
							<div className="flex flex-wrap gap-2">
								{conditions.map((constraint) => (
									<Badge
										key={constraint}
										variant="secondary"
										className="px-3 py-1 text-sm rounded-full"
									>
										{getLabel(constraint)}
									</Badge>
								))}
							</div>
						)}

						{/* Allergies — amber badges */}
						{allergies.length > 0 && (
							<div className="flex flex-wrap gap-2">
								{allergies.map((constraint) => (
									<Badge
										key={constraint}
										className="px-3 py-1 text-sm rounded-full bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200"
									>
										{getLabel(constraint)}
									</Badge>
								))}
							</div>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}
