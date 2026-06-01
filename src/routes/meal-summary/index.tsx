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
import { exportMealPlan } from "@/utils/exportMealPlan";
import { mergePatientConstraints } from "@/utils/foodEvaluator";
import { isAuthenticated } from "@/utils/signup";
import { ActiveConditionsCard } from "../../components/meal-summary/active-conditions-card";
import { ConstraintThresholdsCard } from "../../components/meal-summary/constraint-thresholds-card";
import { MealSummaryMainCard } from "../../components/meal-summary/meal-summary-main-card";
import {
	evaluateConditionViolations,
	ViolationsCard,
} from "../../components/meal-summary/violations-card";
import { constraintMeta } from "../../utils/constraintMeta";
import { calcDailyTotals, DaySelector } from "../meal-planner";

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
	const currentPatient = usePatientStore((state) => state.currentPatient);
	const { getWeekPlan } = useMealPlanStore();
	const [activeDay, setActiveDay] = useState<DayKey>("mon");

	if (!currentPatient) {
		return (
			<div className="flex items-center justify-center h-full p-12 text-muted-foreground">
				No patient selected. Please go back and select a patient.
			</div>
		);
	}

	const today = new Date().toISOString().slice(0, 10);
	const currentPatientInfo = `${currentPatient.patientName} · ${currentPatient.weightKg} kg · ${today}`;
	const merged = mergePatientConstraints(currentPatient.conditions);
	const weekPlan = getWeekPlan(currentPatient.id);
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
					onClick: () =>
						exportMealPlan(
							weekPlan,
							currentPatient.patientName,
							currentPatientInfo,
							today,
						),
				}}
			/>

			<div className="mb-6">
				<p className="text-base font-semibold mb-3">Select day</p>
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
