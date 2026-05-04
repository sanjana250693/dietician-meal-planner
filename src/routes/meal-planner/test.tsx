import { createFileRoute } from "@tanstack/react-router";
import { AddFoodsCard } from "@/routes/meal-planner/add-foods-card";

export const Route = createFileRoute("/meal-planner/test")({
	component: TestPage,
});

function TestPage() {
	return (
		<div className="max-w-3xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-6">Component test</h1>
			<AddFoodsCard />
		</div>
	);
}
