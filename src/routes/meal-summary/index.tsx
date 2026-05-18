import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/header/page-header";

export const Route = createFileRoute("/meal-summary/")({
	component: CreateNewPatient,
});

function CreateNewPatient() {
	return (
		<div className="max-w-3xl mx-auto p-6">
			<PageHeader
				backLink={{ label: "Back to Meal Planner", to: "/meal-planner" }}
				title="Meal Plan Summary"
			/>
		</div>
	);
}
