import { useNavigate } from "@tanstack/react-router";
import { ChevronRight, Pencil, Trash2 } from "lucide-react";
import { dietaryConstraints } from "@/data/constraints";
import type { Patient } from "@/stores/storePatientData";
import { usePatientStore } from "@/stores/storePatientData";

type Props = {
	patient: Patient;
	onDelete: (id: string) => void;
};

function initials(name: string) {
	return name
		.split(" ")
		.map((w) => w[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);
}

function conditionLabel(key: string): string {
	return (
		dietaryConstraints.conditions[
			key as keyof typeof dietaryConstraints.conditions
		]?.display_name ?? key.replace(/_/g, " ")
	);
}

function allergyLabel(key: string): string {
	return (
		dietaryConstraints.allergies[
			key as keyof typeof dietaryConstraints.allergies
		]?.display_name ?? key.replace(/_/g, " ")
	);
}

export default function PatientCard({ patient, onDelete }: Props) {
	const navigate = useNavigate();
	const setPatient = usePatientStore((state) => state.setPatient);

	function handleCardClick() {
		setPatient(patient);
		navigate({ to: "/meal-planner" });
	}

	function handleEditClick(e: React.MouseEvent) {
		e.stopPropagation();
		setPatient(patient);
		navigate({ to: "/new-patient" });
	}

	function handleDeleteClick(e: React.MouseEvent) {
		e.stopPropagation();
		onDelete(patient.id);
	}

	return (
		<button
			type="button"
			className="w-full text-left bg-background border border-border rounded-xl px-4 py-3 flex items-center gap-3 hover:bg-muted/50 transition-colors group"
			onClick={handleCardClick}
		>
			{/* Avatar */}
			<div className="h-10 w-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center font-semibold text-sm shrink-0 select-none">
				{initials(patient.patientName)}
			</div>

			{/* Info */}
			<div className="flex-1 min-w-0">
				<div className="flex items-center gap-1.5">
					<span className="font-semibold text-foreground text-sm">
						{patient.patientName}
					</span>
					<button
						type="button"
						onClick={handleEditClick}
						aria-label={`Edit ${patient.patientName}`}
						className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100 shrink-0"
					>
						<Pencil className="h-3 w-3" />
					</button>
				</div>
				<p className="text-xs text-muted-foreground mt-0.5">
					{patient.weightKg} kg
					{patient.lastVisit && ` · Last visit: ${patient.lastVisit}`}
				</p>
				{(patient.conditions.length > 0 || patient.allergies.length > 0) && (
					<div className="flex flex-wrap gap-1 mt-1.5">
						{patient.conditions.map((c) => (
							<span
								key={c}
								className="text-xs px-2 py-0.5 rounded-full font-medium bg-secondary text-secondary-foreground"
							>
								{conditionLabel(c)}
							</span>
						))}
						{patient.allergies.map((a) => (
							<span
								key={a}
								className="text-xs px-2 py-0.5 rounded-full font-medium bg-destructive/10 text-destructive"
							>
								{allergyLabel(a)}
							</span>
						))}
					</div>
				)}
			</div>

			{/* Delete button */}
			<button
				type="button"
				onClick={handleDeleteClick}
				aria-label={`Delete ${patient.patientName}`}
				className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
			>
				<Trash2 className="h-3.5 w-3.5" />
			</button>

			{/* Chevron */}
			<ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" />
		</button>
	);
}
