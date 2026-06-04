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
import { Button } from "@/components/ui/button";
import {
	type DayKey,
	useMealPlanStore,
	WEEK_DAYS,
} from "@/stores/storeMealPlans";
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
	food: {
		id: number;
		name: string;
		foodCategory?: string;
		calories_kcal: number;
		carbs_g: number;
		protein_g: number;
		fat_g: number;
		potassium_mg?: number;
		sodium_mg?: number;
		phosphorus_mg?: number;
		fiber_g?: number;
	};
	grams: number;
};

export type MealPlan = Record<MealType, SelectedFood[]>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const emptyMeals: MealPlan = {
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

// ─── Day selector ─────────────────────────────────────────────────────────────

export function DaySelector({
	activeDay,
	setActiveDay,
	weekPlanFoodCounts,
}: {
	activeDay: DayKey;
	setActiveDay: (d: DayKey) => void;
	weekPlanFoodCounts: Record<DayKey, number>;
}) {
	return (
		<div className="flex gap-1 flex-wrap">
			{WEEK_DAYS.map(({ key, label }) => {
				const count = weekPlanFoodCounts[key] ?? 0;
				const isActive = key === activeDay;
				return (
					<button
						key={key}
						type="button"
						onClick={() => setActiveDay(key)}
						className={[
							"relative flex flex-col items-center justify-center px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
							isActive
								? "bg-primary text-primary-foreground border-primary shadow-sm"
								: "bg-background text-muted-foreground border-border hover:bg-accent hover:text-accent-foreground",
						].join(" ")}
					>
						{label}
						{count > 0 && (
							<span
								className={[
									"absolute -top-1.5 -right-1.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full text-[10px] font-semibold",
									isActive
										? "bg-green-600 text-white"
										: "bg-primary text-primary-foreground",
								].join(" ")}
							>
								{count}
							</span>
						)}
					</button>
				);
			})}
		</div>
	);
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function MealPlanner() {
	const navigate = useNavigate();
	const currentPatient = usePatientStore((state) => state.currentPatient);
	const { getWeekPlan, getDayMeals, setDayMeals, resetWeek } =
		useMealPlanStore();

	const [activeDay, setActiveDay] = useState<DayKey>("mon");
	const [confirmingReset, setConfirmingReset] = useState(false);
	const [constraints, setConstraints] = useState<DietaryConstraint[]>([
		...(currentPatient?.conditions ?? []),
		...(currentPatient?.allergies ?? []),
	] as DietaryConstraint[]);

	useEffect(() => {
		setConstraints([
			...(currentPatient?.conditions ?? []),
			...(currentPatient?.allergies ?? []),
		] as DietaryConstraint[]);
	}, [currentPatient]);

	const patientId = currentPatient?.id ?? "guest";
	const weekPlan = getWeekPlan(patientId);
	const meals = getDayMeals(patientId, activeDay);

	// Food counts per day for the day selector badges
	const weekPlanFoodCounts = Object.fromEntries(
		WEEK_DAYS.map(({ key }) => [
			key,
			Object.values(weekPlan[key]).flat().length,
		]),
	) as Record<DayKey, number>;

	const dailyTotals = calcDailyTotals(meals);

	const activeDayLabel =
		WEEK_DAYS.find((d) => d.key === activeDay)?.label ?? activeDay;

	const subtitle = currentPatient
		? `${currentPatient.patientName} · ${currentPatient.weightKg} kg`
		: "Weekly Plan";

	return (
		<div className="max-w-6xl mx-auto p-6">
			<div className="flex items-start justify-between gap-3">
				<PageHeader
					backLink={{ label: "Back to Patient Profile", to: "/new-patient" }}
					title="Weekly Meal Planner"
					subtitle={subtitle}
				/>
				<div className="flex items-center gap-2 shrink-0 mt-8">
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="border-destructive/40 text-destructive hover:bg-destructive/10"
						onClick={() => setConfirmingReset(true)}
					>
						New Week
					</Button>
					<Button
						type="button"
						size="sm"
						onClick={() => navigate({ to: "/meal-summary" })}
					>
						Save & Review Plan
					</Button>
				</div>
			</div>

			{/* Confirmation banner */}
			{confirmingReset && (
				<div className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
					<span className="text-destructive font-medium">
						This will clear all meals for every day. Are you sure?
					</span>
					<div className="flex gap-2 shrink-0">
						<Button
							type="button"
							variant="destructive"
							size="sm"
							onClick={() => {
								resetWeek(patientId);
								setActiveDay("mon");
								setConfirmingReset(false);
							}}
						>
							Yes, clear plan
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setConfirmingReset(false)}
						>
							Cancel
						</Button>
					</div>
				</div>
			)}

			{/* Day selector */}
			<div className="mb-6">
				<p className="text-base font-semibold mb-3">Select day</p>
				<DaySelector
					activeDay={activeDay}
					setActiveDay={setActiveDay}
					weekPlanFoodCounts={weekPlanFoodCounts}
				/>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
				<div>
					<p className="text-base font-semibold mb-3">
						{activeDayLabel} — meals
					</p>
					<AddFoodsCard
						meals={meals}
						setMeals={(updated) => setDayMeals(patientId, activeDay, updated)}
						patientConditions={currentPatient?.conditions}
						patientAllergies={currentPatient?.allergies}
						patientWeightKg={currentPatient?.weightKg}
					/>
				</div>

				<div className="space-y-4">
					<DailyTotalsCard totals={dailyTotals} />
					<ActiveConstraintsCard constraints={constraints} />
					<ConstraintStatusCard
						constraints={constraints}
						totals={dailyTotals}
						meals={meals}
					/>
				</div>
			</div>
		</div>
	);
}
