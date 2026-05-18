import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MealPlan } from "@/routes/meal-planner";

type MealPlanStore = {
	mealsByPatient: Record<string, MealPlan>;
	getMeals: (patientId: string) => MealPlan;
	setMeals: (patientId: string, meals: MealPlan) => void;
	resetMeals: (patientId: string) => void;
};

const emptyMeals: MealPlan = {
	breakfast: [],
	lunch: [],
	dinner: [],
	snack: [],
};

export const useMealPlanStore = create<MealPlanStore>()(
	persist(
		(set, get) => ({
			mealsByPatient: {},
			getMeals: (patientId) => get().mealsByPatient[patientId] ?? emptyMeals,
			setMeals: (patientId, meals) =>
				set((state) => ({
					mealsByPatient: { ...state.mealsByPatient, [patientId]: meals },
				})),
			resetMeals: (patientId) =>
				set((state) => ({
					mealsByPatient: { ...state.mealsByPatient, [patientId]: emptyMeals },
				})),
		}),
		{ name: "meal-plan-storage" },
	),
);
