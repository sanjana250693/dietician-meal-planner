import { useNavigate } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePatientStore } from "@/stores/storePatientData";
import type { Patient } from "@/utils/savePatient";

type Props = {
	patient: Patient;
	onDelete: (id: string) => void;
};

export default function PatientCard({ patient, onDelete }: Props) {
	const navigate = useNavigate();
	const setPatient = usePatientStore((state) => state.setPatient);

	return (
		<div className="bg-white border border-gray-200 rounded-xl p-6 w-full max-w-sm flex flex-col h-full hover:shadow-lg transition-shadow duration-200">
			{/* Info */}
			<div className="flex justify-between items-start mb-2">
				<div>
					<h3 className="font-medium">{patient.patientName}</h3>

					<div>
						<span className="text-medium text-gray-500">
							{patient.heightCm} cm
						</span>
						<span className="mx-2 text-gray-400">•</span>
						<span className="text-medium text-gray-500">
							{patient.weightKg} kg
						</span>
					</div>
				</div>

				<Button
					variant="ghost"
					className="p-2 rounded-md cursor-pointer hover:bg-gray-200 transition duration-200"
					onClick={() => {
						if (
							window.confirm(
								`Are you sure you want to delete patient ${patient.patientName} and all associated meal plans?`,
							)
						) {
							onDelete(patient.id);
						}
					}}
				>
					<Trash2 className="w-4 h-4 text-red-500 hover:text-red-700" />
				</Button>
			</div>

			{/* Conditions */}
			{(patient.conditions.length > 0 || patient.allergies.length > 0) && (
				<div className="mt-4 mb-4">
					<p className="text-sm text-gray-600 mb-2">Active Conditions:</p>

					<div className="flex flex-wrap gap-2">
						{patient.conditions.map((condition) => (
							<span
								key={condition}
								className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-md font-medium"
							>
								{condition}
							</span>
						))}
						{patient.allergies.map((allergy) => (
							<span
								key={allergy}
								className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-md font-medium"
							>
								{allergy}
							</span>
						))}
					</div>
				</div>
			)}

			{/* Button */}
			<Button
				className="bg-black text-white h-10 w-full mt-auto cursor-pointer hover:opacity-90"
				onClick={() => {
					setPatient(patient); // set this card's patient in the store first
					navigate({ to: "/meal-planner" });
				}}
			>
				Build Meal Plan
			</Button>
		</div>
	);
}
