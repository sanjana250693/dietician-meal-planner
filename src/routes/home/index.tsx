import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import EmptyState from "@/components/HomePage/EmptyState";
import PatientCard from "@/components/HomePage/PatientCard";
import { Button } from "@/components/ui/button";
import { usePatientStore } from "@/stores/storePatientData";
import { isAuthenticated } from "@/utils/signup";

export const Route = createFileRoute("/home/")({
	beforeLoad: () => {
		if (!isAuthenticated()) {
			throw redirect({
				to: "/",
			});
		}
	},
	component: Index,
});

export function Index() {
	const navigate = useNavigate();
	const patients = usePatientStore((state) => state.patients);
	const clearPatient = usePatientStore((state) => state.clearPatient);
	const deletePatient = usePatientStore((state) => state.deletePatient);

	return (
		<div>
			<div className="min-h-screen bg-gray-50 p-10">
				<div className="max-w-7xl mx-auto px-4">
					{/* Header */}
					<div className="flex items-start justify-between mb-6">
						<div>
							<h1 className="text-2xl font-semibold text-gray-900">
								Dietitian Meal Planner
							</h1>
							<p className="text-gray-500 mt-1">
								Manage patient profiles and build meal plans with real-time
								constraint tracking
							</p>
						</div>

						<Button
							className="bg-black text-white h-10 px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer hover:opacity-90"
							onClick={() => {
								clearPatient();
								navigate({ to: "/new-patient" });
							}}
						>
							<Plus size={16} />
							New Patient
						</Button>
					</div>

					{/* Content */}
					{patients.length === 0 ? (
						<EmptyState />
					) : (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
							{patients.map((patient) => (
								<PatientCard
									key={patient.id}
									patient={patient}
									onDelete={(id) => deletePatient(id)}
								/>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
