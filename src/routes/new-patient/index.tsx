import { createFileRoute } from "@tanstack/react-router";
import { NewPatientForm } from "./create-patient";

export const Route = createFileRoute("/new-patient/")({
	component: CreateNewPatient,
});

function CreateNewPatient() {
	return (
		<div className="max-w-3xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-6">Create Patient</h1>
			<NewPatientForm />
		</div>
	);
}
