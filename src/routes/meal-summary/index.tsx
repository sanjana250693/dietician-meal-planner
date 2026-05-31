import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/header/page-header";
import { getLabel } from "@/components/meal-planner/active-constraints-card";
import {
	type DayKey,
	useMealPlanStore,
	WEEK_DAYS,
} from "@/stores/storeMealPlans";
import { usePatientStore } from "@/stores/storePatientData";
import { mergePatientConstraints } from "@/utils/foodEvaluator";
import { isAuthenticated } from "@/utils/signup";
import { constraintMeta } from "../../utils/constraintMeta";
import { calcDailyTotals, DaySelector } from "../meal-planner";
import { ActiveConditionsCard } from "./active-conditions-card";
import { ConstraintThresholdsCard } from "./constraint-thresholds-card";
import { MealSummaryMainCard } from "./meal-summary-main-card";
import { evaluateConditionViolations, ViolationsCard } from "./violations-card";

export const Route = createFileRoute("/meal-summary/")({
	beforeLoad: () => {
		if (!isAuthenticated()) {
			throw redirect({
				to: "/",
			});
		}
	},
	component: MealSummary,
});

function MealSummary() {
	const currentPatient = usePatientStore((state) => state.currentPatient)!;
	const today = new Date().toISOString().slice(0, 10);
	const currentPatientInfo = currentPatient
		? `${currentPatient.patientName} · ${currentPatient.weightKg} kg · ${today}`
		: today;
	const merged = mergePatientConstraints(currentPatient.conditions);
	const { getWeekPlan } = useMealPlanStore();
	const weekPlan = getWeekPlan(currentPatient.id);
	const [activeDay, setActiveDay] = useState<DayKey>("mon");
	const weekPlanFoodCounts = Object.fromEntries(
		WEEK_DAYS.map(({ key }) => [key, 0]),
	) as Record<DayKey, number>;
	const currentMeals = weekPlan[activeDay];
	const dailyTotals = calcDailyTotals(currentMeals);
	const violations = evaluateConditionViolations(
		merged,
		dailyTotals,
		currentPatient.weightKg,
		currentMeals,
	);

	return (
		<div className="max-w-6xl mx-auto p-6">
			<PageHeader
				backLink={{ label: "Back to Meal Planner", to: "/meal-planner" }}
				title="Meal Plan Summary"
				subtitle={currentPatientInfo}
				action={{
					label: "Export Plan",
					icon: "export",
					onClick: () => {},
				}}
			/>

			<div className="mb-6">
				<p className="text-sm text-muted-foreground mb-2">Select day</p>
				<DaySelector
					activeDay={activeDay}
					setActiveDay={setActiveDay}
					weekPlanFoodCounts={weekPlanFoodCounts}
				/>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
				<MealSummaryMainCard
					weekPlan={weekPlan}
					activeDay={activeDay}
					violations={violations.filter((v) => !v.conflict)}
				/>

				<div className="space-y-4">
					<ViolationsCard
						key={activeDay}
						merged={merged}
						dailyTotals={dailyTotals}
						weightKg={currentPatient.weightKg}
						meals={currentMeals}
						allergies={currentPatient.allergies ?? []}
					/>

					<ConstraintThresholdsCard
						merged={merged}
						constraintMeta={constraintMeta}
						currentPatient={currentPatient}
					/>

					<ActiveConditionsCard
						conditions={currentPatient.conditions}
						allergies={currentPatient.allergies}
						getLabel={getLabel}
					/>
				</div>
			</div>
		</div>
	);
}
