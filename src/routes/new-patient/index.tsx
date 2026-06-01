import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/header/page-header";
import { NewPatientForm } from "@/components/new-patient/create-patient";

export const Route = createFileRoute("/new-patient/")({
	component: CreateNewPatient,
});

function CreateNewPatient() {
	return (
		<div>
			<PageHeader
				backLink={{ label: "Back to Home", to: "/home" }}
				title="Create Patient"
			/>
			<NewPatientForm />
		</div>
	);
}
