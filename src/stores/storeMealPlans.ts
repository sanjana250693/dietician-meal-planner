import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MealPlan } from "@/routes/meal-planner/index";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export const WEEK_DAYS: { key: DayKey; label: string }[] = [
	{ key: "mon", label: "Monday" },
	{ key: "tue", label: "Tuesday" },
	{ key: "wed", label: "Wednesday" },
	{ key: "thu", label: "Thursday" },
	{ key: "fri", label: "Friday" },
	{ key: "sat", label: "Saturday" },
	{ key: "sun", label: "Sunday" },
];

export type WeekPlan = Record<DayKey, MealPlan>;

const emptyMeals: MealPlan = {
	breakfast: [],
	lunch: [],
	dinner: [],
	snack: [],
};

const emptyWeek: WeekPlan = {
	mon: { ...emptyMeals },
	tue: { ...emptyMeals },
	wed: { ...emptyMeals },
	thu: { ...emptyMeals },
	fri: { ...emptyMeals },
	sat: { ...emptyMeals },
	sun: { ...emptyMeals },
};

type MealPlanStore = {
	weeklyMealsByPatient: Record<string, WeekPlan>;
	getWeekPlan: (patientId: string) => WeekPlan;
	getDayMeals: (patientId: string, day: DayKey) => MealPlan;
	setDayMeals: (patientId: string, day: DayKey, meals: MealPlan) => void;
	resetWeek: (patientId: string) => void;
	// Legacy compat — used by meal-summary
	getMeals: (patientId: string) => MealPlan;
	setMeals: (patientId: string, meals: MealPlan) => void;
};

export const useMealPlanStore = create<MealPlanStore>()(
	persist(
		(set, get) => ({
			weeklyMealsByPatient: {},

			getWeekPlan: (patientId) =>
				get().weeklyMealsByPatient[patientId] ?? { ...emptyWeek },

			getDayMeals: (patientId, day) =>
				get().weeklyMealsByPatient[patientId]?.[day] ?? { ...emptyMeals },

			setDayMeals: (patientId, day, meals) =>
				set((state) => {
					const existing = state.weeklyMealsByPatient[patientId] ?? {
						...emptyWeek,
					};
					return {
						weeklyMealsByPatient: {
							...state.weeklyMealsByPatient,
							[patientId]: { ...existing, [day]: meals },
						},
					};
				}),

			resetWeek: (patientId) =>
				set((state) => ({
					weeklyMealsByPatient: {
						...state.weeklyMealsByPatient,
						[patientId]: { ...emptyWeek },
					},
				})),

			// Legacy compat: expose monday as "the" day for meal-summary
			getMeals: (patientId) =>
				get().weeklyMealsByPatient[patientId]?.mon ?? { ...emptyMeals },
			setMeals: (patientId, meals) =>
				set((state) => {
					const existing = state.weeklyMealsByPatient[patientId] ?? {
						...emptyWeek,
					};
					return {
						weeklyMealsByPatient: {
							...state.weeklyMealsByPatient,
							[patientId]: { ...existing, mon: meals },
						},
					};
				}),
		}),
		{ name: "meal-plan-storage-v2" },
	),
);
