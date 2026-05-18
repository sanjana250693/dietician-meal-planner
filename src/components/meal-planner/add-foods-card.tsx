import { produce } from "immer";
import { Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FOODS, type Food } from "@/data/foods";
import type { MealPlan } from "@/routes/meal-planner/index";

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
};

export function AddFoodsCard({ meals, setMeals }: AddFoodsCardProps) {
	const [search, setSearch] = useState("");
	const [activeMeal, setActiveMeal] = useState<MealType>("breakfast");

	const filteredFoods = useMemo(() => {
		const searchTerm = search.trim().toLowerCase();
		if (!searchTerm) return [];
		return FOODS.filter((f) => f.name.toLowerCase().includes(searchTerm));
	}, [search]);

	// addFood
	const addFood = (food: Food) => {
		setMeals(
			produce(meals, (draft) => {
				draft[activeMeal].push({ food, grams: 100 });
			}),
		);
		setSearch("");
	};

	// removeFood
	const removeFood = (meal: MealType, index: number) => {
		setMeals(
			produce(meals, (draft) => {
				draft[meal].splice(index, 1);
			}),
		);
	};

	// updateGrams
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
							placeholder="Search for foods..."
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className="pl-9"
						/>
					</div>

					{search.trim().length > 0 && (
						<ScrollArea className="h-72">
							<div className="space-y-2 pr-2">
								{filteredFoods.length === 0 ? (
									<p className="text-sm text-muted-foreground text-center py-8">
										No foods match &ldquo;{search}&rdquo;
									</p>
								) : (
									filteredFoods.map((food) => (
										<div
											key={food.id}
											className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors"
										>
											<div>
												<div className="font-medium">{food.name}</div>
												<div className="text-sm text-muted-foreground">
													{food.calories_kcal} kcal · {food.carbs_g}g carbs ·{" "}
													{food.protein_g}g protein (per 100g)
												</div>
											</div>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												onClick={() => addFood(food)}
												aria-label={`Add ${food.name} to ${activeMeal}`}
											>
												<Plus className="h-4 w-4" />
											</Button>
										</div>
									))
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
						<TabsList className="grid w-full grid-cols-4">
							{MEAL_TABS.map((tab) => {
								const count = meals[tab.value].length;
								return (
									<TabsTrigger
										key={tab.value}
										value={tab.value}
										className="gap-2"
									>
										{tab.label}
										{count > 0 && (
											<span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-muted text-xs font-medium">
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
															<span className="font-medium">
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
