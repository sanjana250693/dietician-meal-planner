import { AlertTriangle } from "lucide-react";
import { type DayKey, WEEK_DAYS } from "@/stores/storeMealPlans";
import { formatNumber } from "@/utils/formatNumber";
import { calcDailyTotals, type MealPlan } from "../../routes/meal-planner";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import type { Violation } from "./violations-card";

type Props = {
	weekPlan: Record<DayKey, MealPlan>;
	activeDay: DayKey;
	violations: Violation[];
};

export function MealSummaryMainCard({
	weekPlan,
	activeDay,
	violations,
}: Props) {
	const currentMeals = weekPlan[activeDay];
	const dailyTotals = calcDailyTotals(currentMeals);
	const activeDayLabel =
		WEEK_DAYS.find((d) => d.key === activeDay)?.label ?? activeDay;
	const mealHasViolation = (mealName: string) =>
		violations.some((v) => v.meal?.toLowerCase() === mealName.toLowerCase());

	return (
		<Card>
			<CardHeader>
				<CardTitle>{activeDayLabel}</CardTitle>
			</CardHeader>
			<CardContent>
				{/* Nutrient Cards Row */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
					<div className="bg-slate-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-slate-600 text-sm font-medium">Calories</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.calories_kcal)} kcal
						</div>
					</div>
					<div className="bg-blue-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-blue-900 text-sm font-medium">Carbs</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.carbs_g)} g
						</div>
					</div>
					<div className="bg-purple-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-purple-900 text-sm font-medium">Protein</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.protein_g)} g
						</div>
					</div>
					<div className="bg-red-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-red-900 text-sm font-medium">Fat</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.fat_g)} g
						</div>
					</div>
					<div className="bg-orange-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-orange-900 text-sm font-medium">Potassium</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.potassium_mg)} mg
						</div>
					</div>
					<div className="bg-pink-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-pink-900 text-sm font-medium">Sodium</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.sodium_mg)} mg
						</div>
					</div>
					<div className="bg-amber-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-amber-900 text-sm font-medium">Phosphorus</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.phosphorus_mg)} mg
						</div>
					</div>
					<div className="bg-green-50 rounded-xl p-4 flex flex-col items-start">
						<div className="text-green-900 text-sm font-medium">Fiber</div>
						<div className="font-bold text-lg">
							{formatNumber(dailyTotals.fiber_g)} g
						</div>
					</div>
				</div>

				<hr className="my-4" />
				{/* Meals Breakdown */}
				<div className="space-y-6">
					{/* Breakfast */}
					<div>
						<div className="font-semibold text-md mb-2 flex items-center gap-1">
							Breakfast
							{mealHasViolation("breakfast") && (
								<AlertTriangle className="w-4 h-4 text-red-500" />
							)}
						</div>
						<div className="space-y-2">
							{currentMeals.breakfast.length === 0 ? (
								<p className="text-sm text-gray-400">No foods added</p>
							) : (
								currentMeals.breakfast.map((item) => {
									const food = item.food;
									const f = item.grams / 100;

									return (
										<div
											key={item.food.id}
											className="bg-green-50 rounded-lg px-4 py-2 flex items-center justify-between"
										>
											<div className="flex flex-col items-start">
												<span>{food.name}</span>
												<span className="text-xs text-gray-500">
													{item.grams}g
												</span>
											</div>
											<span className="text-xs text-gray-400 ml-4">
												C: {formatNumber(food.carbs_g * f)}g
												<br />
												P: {formatNumber(food.protein_g * f)}g
												<br />
												F: {formatNumber(food.fat_g * f)}g
											</span>
										</div>
									);
								})
							)}
						</div>
					</div>
					{/* Lunch */}
					<div>
						<div className="font-semibold text-md mb-2 flex items-center gap-1">
							Lunch
							{mealHasViolation("lunch") && (
								<AlertTriangle className="w-4 h-4 text-red-500" />
							)}
						</div>
						<div className="space-y-2">
							{currentMeals.lunch.length === 0 ? (
								<p className="text-sm text-gray-400">No foods added</p>
							) : (
								currentMeals.lunch.map((item) => {
									const food = item.food;
									const f = item.grams / 100;

									return (
										<div
											key={item.food.id}
											className="bg-green-50 rounded-lg px-4 py-2 flex items-center justify-between"
										>
											<div className="flex flex-col items-start">
												<span>{food.name}</span>
												<span className="text-xs text-gray-500">
													{item.grams}g
												</span>
											</div>
											<span className="text-xs text-gray-400 ml-4">
												C: {formatNumber(food.carbs_g * f)}g
												<br />
												P: {formatNumber(food.protein_g * f)}g
												<br />
												F: {formatNumber(food.fat_g * f)}g
											</span>
										</div>
									);
								})
							)}
						</div>
					</div>
					{/* Snack */}
					<div>
						<div className="font-semibold text-md mb-2 flex items-center gap-1">
							Snack
							{mealHasViolation("snack") && (
								<AlertTriangle className="w-4 h-4 text-red-500" />
							)}
						</div>
						<div className="space-y-2">
							{currentMeals.snack.length === 0 ? (
								<p className="text-sm text-gray-400">No foods added</p>
							) : (
								currentMeals.snack.map((item) => {
									const food = item.food;
									const f = item.grams / 100;

									return (
										<div
											key={item.food.id}
											className="bg-green-50 rounded-lg px-4 py-2 flex items-center justify-between"
										>
											<div className="flex flex-col items-start">
												<span>{food.name}</span>
												<span className="text-xs text-gray-500">
													{item.grams}g
												</span>
											</div>
											<span className="text-xs text-gray-400 ml-4">
												C: {formatNumber(food.carbs_g * f)}g
												<br />
												P: {formatNumber(food.protein_g * f)}g
												<br />
												F: {formatNumber(food.fat_g * f)}g
											</span>
										</div>
									);
								})
							)}
						</div>
					</div>
					{/* Dinner */}
					<div>
						<div className="font-semibold text-md mb-2 flex items-center gap-1">
							Dinner
							{mealHasViolation("dinner") && (
								<AlertTriangle className="w-4 h-4 text-red-500" />
							)}
						</div>
						<div className="space-y-2">
							{currentMeals.dinner.length === 0 ? (
								<p className="text-sm text-gray-400">No foods added</p>
							) : (
								currentMeals.dinner.map((item) => {
									const food = item.food;
									const f = item.grams / 100;

									return (
										<div
											key={item.food.id}
											className="bg-green-50 rounded-lg px-4 py-2 flex items-center justify-between"
										>
											<div className="flex flex-col items-start">
												<span>{food.name}</span>
												<span className="text-xs text-gray-500">
													{item.grams}g
												</span>
											</div>
											<span className="text-xs text-gray-400 ml-4">
												C: {formatNumber(food.carbs_g * f)}g
												<br />
												P: {formatNumber(food.protein_g * f)}g
												<br />
												F: {formatNumber(food.fat_g * f)}g
											</span>
										</div>
									);
								})
							)}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
