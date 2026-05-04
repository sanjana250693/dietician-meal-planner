import { createFileRoute } from "@tanstack/react-router";
import { usePatientStore } from "@/stores/storePatientData";

export const Route = createFileRoute("/learn/sanjana/mealPlanner")({
	component: RouteComponent,
});

function RouteComponent() {
	const patient = usePatientStore((state) => state.currentPatient);
	return (
		<div>
			<h2>{patient?.patientName}</h2>
			<p>Weight: {patient?.weightKg} kg</p>
			<p>Height: {patient?.heightCm} cm</p>

			<div>
				<h3>Conditions</h3>
				{patient?.conditions.map((c) => (
					<p key={c}>{c}</p>
				))}
			</div>

			<div>
				<h3>Allergies</h3>
				{patient?.allergies.map((a) => (
					<p key={a}>{a}</p>
				))}
			</div>
		</div>
	);
}
