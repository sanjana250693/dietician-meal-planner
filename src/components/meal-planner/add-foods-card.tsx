import { useQuery } from "@tanstack/react-query";
import { produce } from "immer";
import { Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
	getNutrient,
	searchFoods,
	USDA_NUTRIENT_MAP,
	type USDAFood,
} from "@/api/usda";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MealPlan, SelectedFood } from "@/routes/meal-planner/index";
import { evaluateFood } from "@/utils/foodEvaluator";

type MealType = "breakfast" | "lunch" | "dinner" | "snack";

const MEAL_TABS: { value: MealType; label: string }[] = [
	{ value: "breakfast", label: "Breakfast" },
	{ value: "lunch", label: "Lunch" },
	{ value: "snack", label: "Snack" },
	{ value: "dinner", label: "Dinner" },
];

type AddFoodsCardProps = {
	meals: MealPlan;
	setMeals: (meals: MealPlan) => void;
	patientConditions?: string[];
	patientAllergies?: string[];
	patientWeightKg?: number;
};

function StatusBadge({ status }: { status: "safe" | "warning" | "blocked" }) {
	if (status === "safe")
		return (
			<span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
				✅ Safe
			</span>
		);
	if (status === "warning")
		return (
			<span className="text-xs font-medium text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
				⚠ Warning
			</span>
		);
	return (
		<span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
			❌ Avoid
		</span>
	);
}

export function AddFoodsCard({
	meals,
	setMeals,
	patientConditions = [],
	patientAllergies = [],
	patientWeightKg,
}: AddFoodsCardProps) {
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	useEffect(() => {
		const timer = setTimeout(() => setDebouncedSearch(search), 400);
		return () => clearTimeout(timer);
	}, [search]);

	const [activeMeal, setActiveMeal] = useState<MealType>("breakfast");
	const [expandedFoodId, setExpandedFoodId] = useState<number | null>(null);

	const patientProfile = {
		conditions: patientConditions,
		allergies: patientAllergies as (
			| "peanut"
			| "lactose"
			| "egg"
			| "soy"
			| "tree_nut"
			| "gluten"
			| "shellfish"
			| "fish"
		)[],
		weightKg: patientWeightKg,
	};

	const { data, isLoading, isError, error } = useQuery({
		queryKey: ["foods", debouncedSearch],
		queryFn: () => searchFoods(debouncedSearch),
		enabled: debouncedSearch.trim().length >= 3,
		staleTime: 30_000,
	});

	const addFood = (food: USDAFood) => {
		const newItem = {
			food: {
				id: food.fdcId,
				name: food.description,
				foodCategory: food.foodCategory,
				calories_kcal: getNutrient(food, USDA_NUTRIENT_MAP.calories),
				carbs_g: getNutrient(food, USDA_NUTRIENT_MAP.carbs),
				protein_g: getNutrient(food, USDA_NUTRIENT_MAP.protein),
				fat_g: getNutrient(food, USDA_NUTRIENT_MAP.fat),
				potassium_mg: getNutrient(food, USDA_NUTRIENT_MAP.potassium),
				sodium_mg: getNutrient(food, USDA_NUTRIENT_MAP.sodium),
				phosphorus_mg: getNutrient(food, USDA_NUTRIENT_MAP.phosphorus),
				fiber_g: getNutrient(food, USDA_NUTRIENT_MAP.fiber),
			},
			grams: 100,
		};
		setMeals(
			produce(meals, (draft) => {
				draft[activeMeal].push(newItem as SelectedFood);
			}),
		);
		setSearch("");
		setExpandedFoodId(null);
	};

	const removeFood = (meal: MealType, index: number) => {
		setMeals(
			produce(meals, (draft) => {
				draft[meal].splice(index, 1);
			}),
		);
	};

	const updateGrams = (meal: MealType, index: number, grams: number) => {
		setMeals(
			produce(meals, (draft) => {
				draft[meal][index].grams = grams;
			}),
		);
	};

	return (
		<div className="space-y-4">
			{/* Search card */}
			<Card>
				<CardHeader>
					<CardTitle>Add Foods</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="relative">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							type="search"
							placeholder="Search USDA food database (min. 3 letters)..."
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className="pl-9"
						/>
					</div>

					{search.trim().length > 0 && search.trim().length < 3 && (
						<p className="text-sm text-muted-foreground">
							Type at least 3 letters to search
						</p>
					)}

					{isLoading && (
						<p className="text-sm text-muted-foreground animate-pulse">
							Searching USDA database…
						</p>
					)}

					{isError && (
						<div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg">
							{(error as Error).message}
						</div>
					)}

					{data && search.trim().length >= 3 && (
						<ScrollArea className="h-72">
							<div className="space-y-2 pr-2">
								{data.foods.length === 0 ? (
									<p className="text-sm text-muted-foreground text-center py-8">
										No results for &ldquo;{search}&rdquo;
									</p>
								) : (
									data.foods.map((food: USDAFood) => {
										const evaluation = evaluateFood(food, patientProfile);
										const isExpanded = expandedFoodId === food.fdcId;

										return (
											<button
												key={food.fdcId}
												type="button"
												className="w-full text-left rounded-lg border p-3 hover:bg-accent/50 transition-colors"
												onClick={() =>
													setExpandedFoodId(isExpanded ? null : food.fdcId)
												}
											>
												<div className="flex items-center justify-between gap-2">
													<div className="min-w-0 flex-1">
														<div className="font-medium text-sm truncate">
															{food.description}
														</div>
														{food.brandName && (
															<div className="text-xs text-muted-foreground">
																{food.brandName}
															</div>
														)}
													</div>
													<div className="flex items-center gap-2 shrink-0">
														<StatusBadge status={evaluation.status} />
														<Button
															type="button"
															variant="ghost"
															size="icon"
															className="h-7 w-7"
															onClick={(e) => {
																e.stopPropagation();
																addFood(food);
															}}
															aria-label={`Add ${food.description} to ${activeMeal}`}
														>
															<Plus className="h-4 w-4" />
														</Button>
													</div>
												</div>

												{isExpanded && (
													<div className="mt-2 pt-2 border-t text-xs text-muted-foreground space-y-1">
														<div className="grid grid-cols-3 gap-x-4 gap-y-0.5">
															<span>
																Cal:{" "}
																{getNutrient(
																	food,
																	USDA_NUTRIENT_MAP.calories,
																).toFixed(0)}{" "}
																kcal
															</span>
															<span>
																Carbs:{" "}
																{getNutrient(
																	food,
																	USDA_NUTRIENT_MAP.carbs,
																).toFixed(1)}
																g
															</span>
															<span>
																Protein:{" "}
																{getNutrient(
																	food,
																	USDA_NUTRIENT_MAP.protein,
																).toFixed(1)}
																g
															</span>
															<span>
																Fat:{" "}
																{getNutrient(
																	food,
																	USDA_NUTRIENT_MAP.fat,
																).toFixed(1)}
																g
															</span>
															<span>
																Na:{" "}
																{getNutrient(
																	food,
																	USDA_NUTRIENT_MAP.sodium,
																).toFixed(0)}
																mg
															</span>
															<span>
																K:{" "}
																{getNutrient(
																	food,
																	USDA_NUTRIENT_MAP.potassium,
																).toFixed(0)}
																mg
															</span>
														</div>
														{evaluation.warnings.length > 0 && (
															<div className="space-y-0.5 pt-1">
																{evaluation.warnings.map((w) => (
																	<p key={w} className="text-yellow-700">
																		⚠ {w}
																	</p>
																))}
															</div>
														)}
														{evaluation.reasons.length > 0 && (
															<div className="space-y-0.5 pt-1">
																{evaluation.reasons.map((r) => (
																	<p key={r} className="text-red-700">
																		❌ {r}
																	</p>
																))}
															</div>
														)}
													</div>
												)}
											</button>
										);
									})
								)}
							</div>
						</ScrollArea>
					)}
				</CardContent>
			</Card>

			{/* Meals card */}
			<Card>
				<CardHeader>
					<CardTitle>Meals</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs
						value={activeMeal}
						onValueChange={(v) => setActiveMeal(v as MealType)}
					>
						<TabsList className="grid w-full grid-cols-4 bg-green-50 border-green-200">
							{MEAL_TABS.map((tab) => {
								const count = meals[tab.value].length;
								return (
									<TabsTrigger
										key={tab.value}
										value={tab.value}
										className="gap-2 data-active:bg-green-700 data-active:text-white"
									>
										{tab.label}
										{count > 0 && (
											<span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-green-600 text-white text-xs font-medium">
												{count}
											</span>
										)}
									</TabsTrigger>
								);
							})}
						</TabsList>

						{MEAL_TABS.map((tab) => {
							const entries = meals[tab.value];
							return (
								<TabsContent key={tab.value} value={tab.value} className="mt-4">
									{entries.length === 0 ? (
										<div className="text-center py-8 text-muted-foreground text-sm">
											<p>No foods added yet</p>
											<p>Search and add foods above</p>
										</div>
									) : (
										<div className="space-y-3">
											{entries.map((item, idx) => {
												const factor = item.grams / 100;
												return (
													<div
														key={`${item.food.id}-${idx}`}
														className="rounded-lg border p-3 space-y-2"
													>
														<div className="flex items-center justify-between">
															<span className="font-medium text-sm">
																{item.food.name}
															</span>
															<Button
																type="button"
																variant="ghost"
																size="icon"
																className="h-7 w-7"
																onClick={() => removeFood(tab.value, idx)}
																aria-label={`Remove ${item.food.name}`}
															>
																<X className="h-3.5 w-3.5 text-destructive" />
															</Button>
														</div>
														<div className="flex items-center gap-2">
															<Input
																type="number"
																min={0}
																className="w-20 h-8"
																value={item.grams}
																onChange={(e) =>
																	updateGrams(
																		tab.value,
																		idx,
																		Number(e.target.value) || 0,
																	)
																}
															/>
															<span className="text-sm text-muted-foreground">
																grams
															</span>
														</div>
														<div className="text-xs text-muted-foreground">
															{Math.round(item.food.calories_kcal * factor)}{" "}
															kcal · {(item.food.carbs_g * factor).toFixed(1)}g
															carbs ·{" "}
															{(item.food.protein_g * factor).toFixed(1)}g
															protein · {(item.food.fat_g * factor).toFixed(1)}g
															fat
														</div>
													</div>
												);
											})}

											{/* Meal totals */}
											<div className="pt-3 border-t">
												<p className="text-sm font-medium mb-2">Meal totals</p>
												<div className="grid grid-cols-2 gap-x-8 gap-y-1 text-xs text-muted-foreground">
													{(() => {
														const totals = entries.reduce(
															(acc, item) => {
																const f = item.grams / 100;
																return {
																	cal: acc.cal + item.food.calories_kcal * f,
																	carbs: acc.carbs + item.food.carbs_g * f,
																	protein:
																		acc.protein + item.food.protein_g * f,
																	fat: acc.fat + item.food.fat_g * f,
																	potassium:
																		acc.potassium +
																		(item.food.potassium_mg ?? 0) * f,
																	sodium:
																		acc.sodium + (item.food.sodium_mg ?? 0) * f,
																};
															},
															{
																cal: 0,
																carbs: 0,
																protein: 0,
																fat: 0,
																potassium: 0,
																sodium: 0,
															},
														);
														return (
															<>
																<span>
																	Calories: {Math.round(totals.cal)} kcal
																</span>
																<span>Carbs: {totals.carbs.toFixed(1)}g</span>
																<span>
																	Protein: {totals.protein.toFixed(1)}g
																</span>
																<span>Fat: {totals.fat.toFixed(1)}g</span>
																<span>
																	Potassium: {Math.round(totals.potassium)}mg
																</span>
																<span>
																	Sodium: {Math.round(totals.sodium)}mg
																</span>
															</>
														);
													})()}
												</div>
											</div>
										</div>
									)}
								</TabsContent>
							);
						})}
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}
