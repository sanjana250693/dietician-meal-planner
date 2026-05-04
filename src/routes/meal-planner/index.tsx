import { createFileRoute } from "@tanstack/react-router";
import { AddFoodsCard } from "@/routes/meal-planner/add-foods-card";

export const Route = createFileRoute("/meal-planner/")({
	component: MealPlanner,
});

function MealPlanner() {
	return (
		<div className="max-w-3xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-6">Meal Planner</h1>
			<AddFoodsCard />
		</div>
	);
}
