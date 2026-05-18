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

type DailyTotalsCardProps = {
	totals: NutrientTotals;
};

type NutrientRowProps = {
	label: string;
	value: string;
};

function NutrientRow({ label, value }: NutrientRowProps) {
	return (
		<div className="flex flex-col gap-0.5">
			<span className="text-sm text-muted-foreground">{label}</span>
			<span className="text-base font-semibold">{value}</span>
		</div>
	);
}

export function DailyTotalsCard({ totals }: DailyTotalsCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Daily Totals</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="grid grid-cols-2 gap-x-8 gap-y-4">
					<NutrientRow
						label="Calories"
						value={`${Math.round(totals.calories_kcal)} kcal`}
					/>
					<NutrientRow label="Carbs" value={`${totals.carbs_g.toFixed(1)}g`} />
					<NutrientRow
						label="Protein"
						value={`${totals.protein_g.toFixed(1)}g`}
					/>
					<NutrientRow label="Fat" value={`${totals.fat_g.toFixed(1)}g`} />
					<NutrientRow
						label="Potassium"
						value={`${Math.round(totals.potassium_mg)} mg`}
					/>
					<NutrientRow
						label="Sodium"
						value={`${Math.round(totals.sodium_mg)} mg`}
					/>
					<NutrientRow
						label="Phosphorus"
						value={`${Math.round(totals.phosphorus_mg)} mg`}
					/>
					<NutrientRow label="Fiber" value={`${totals.fiber_g.toFixed(1)}g`} />
				</div>
			</CardContent>
		</Card>
	);
}
