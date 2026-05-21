import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/header/page-header";
import {
	ActiveConstraintsCard,
	type DietaryConstraint,
} from "@/components/meal-planner/active-constraints-card";
import { AddFoodsCard } from "@/components/meal-planner/add-foods-card";
import { ConstraintStatusCard } from "@/components/meal-planner/constraint-status-card";
import { DailyTotalsCard } from "@/components/meal-planner/daily-totals-card";
import type { Food } from "@/data/foods";
import { useMealPlanStore } from "@/stores/storeMealPlans";
import { usePatientStore } from "@/stores/storePatientData";
import { isAuthenticated } from "@/utils/signup";

export const Route = createFileRoute("/meal-planner/")({
	beforeLoad: () => {
		if (!isAuthenticated()) {
			throw redirect({
				to: "/",
			});
		}
	},
	component: MealPlanner,
});

// ─── Types ────────────────────────────────────────────────────────────────────

type MealType = "breakfast" | "lunch" | "snack" | "dinner";

export type SelectedFood = {
	food: Food;
	grams: number;
};

export type MealPlan = Record<MealType, SelectedFood[]>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const emptyMeals: MealPlan = {
	breakfast: [],
	lunch: [],
	dinner: [],
	snack: [],
};

const EMPTY_TOTALS = {
	calories_kcal: 0,
	carbs_g: 0,
	protein_g: 0,
	fat_g: 0,
	potassium_mg: 0,
	sodium_mg: 0,
	phosphorus_mg: 0,
	fiber_g: 0,
};

export function calcDailyTotals(meals: MealPlan) {
	return Object.values(meals)
		.flat()
		.reduce((acc, item) => {
			const f = item.grams / 100;
			return {
				calories_kcal: acc.calories_kcal + item.food.calories_kcal * f,
				carbs_g: acc.carbs_g + item.food.carbs_g * f,
				protein_g: acc.protein_g + item.food.protein_g * f,
				fat_g: acc.fat_g + item.food.fat_g * f,
				potassium_mg: acc.potassium_mg + (item.food.potassium_mg ?? 0) * f,
				sodium_mg: acc.sodium_mg + (item.food.sodium_mg ?? 0) * f,
				phosphorus_mg: acc.phosphorus_mg + (item.food.phosphorus_mg ?? 0) * f,
				fiber_g: acc.fiber_g + (item.food.fiber_g ?? 0) * f,
			};
		}, EMPTY_TOTALS);
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function MealPlanner() {
	const navigate = useNavigate();
	const currentPatient = usePatientStore((state) => state.currentPatient);
	const { getMeals, setMeals } = useMealPlanStore();
	const meals = currentPatient ? getMeals(currentPatient.id) : emptyMeals;
	const [constraints, setConstraints] = useState<DietaryConstraint[]>([
		...(currentPatient?.conditions ?? []),
		...(currentPatient?.allergies ?? []),
	] as DietaryConstraint[]);

	console.log(currentPatient?.conditions);
	useEffect(() => {
		setConstraints([
			...(currentPatient?.conditions ?? []),
			...(currentPatient?.allergies ?? []),
		] as DietaryConstraint[]);
	}, [currentPatient]);

	const dailyTotals = calcDailyTotals(meals);

	const today = new Date().toISOString().slice(0, 10);

	// subtitle:
	const subtitle = currentPatient
		? `${currentPatient.patientName} · ${currentPatient.weightKg} kg · ${today}`
		: today;

	return (
		<div className="max-w-6xl mx-auto p-6">
			<PageHeader
				backLink={{ label: "Back to Patient Profile", to: "/new-patient" }}
				title="Meal Planner"
				subtitle={subtitle}
				action={{
					label: "Save & Review Plan",
					icon: "save",
					onClick: () => navigate({ to: "/meal-summary" }),
				}}
			/>

			<div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
				<AddFoodsCard
					meals={meals}
					setMeals={(updated) =>
						currentPatient && setMeals(currentPatient.id, updated)
					}
				/>

				<div className="space-y-4">
					<DailyTotalsCard totals={dailyTotals} />
					<ActiveConstraintsCard constraints={constraints} />
					<ConstraintStatusCard
						constraints={constraints}
						totals={dailyTotals}
					/>
				</div>
			</div>
		</div>
	);
}
