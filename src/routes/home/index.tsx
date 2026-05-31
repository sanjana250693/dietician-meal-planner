import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import PatientCard from "@/components/HomePage/PatientCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMealPlanStore } from "@/stores/storeMealPlans";
import { usePatientStore } from "@/stores/storePatientData";
import { getCurrentDietician, isAuthenticated } from "@/utils/signup";

export const Route = createFileRoute("/home/")({
	beforeLoad: () => {
		if (!isAuthenticated()) {
			throw redirect({ to: "/" });
		}
	},
	component: Index,
});

function AvatarCircle({ name }: { name: string }) {
	const initials = name
		.split(" ")
		.map((w) => w[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);
	return (
		<div className="h-20 w-20 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-2xl font-bold select-none mx-auto">
			{initials}
		</div>
	);
}

function StatCard({
	label,
	value,
	valueClass,
}: {
	label: string;
	value: number;
	valueClass?: string;
}) {
	return (
		<div className="bg-muted/50 rounded-lg p-3">
			<p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
				{label}
			</p>
			<p className={`text-3xl font-bold ${valueClass ?? "text-foreground"}`}>
				{value}
			</p>
		</div>
	);
}

export function Index() {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");

	const clearPatient = usePatientStore((state) => state.clearPatient);
	const deletePatient = usePatientStore((state) => state.deletePatient);
	const getPatientsForCurrentDietitian = usePatientStore(
		(state) => state.getPatientsForCurrentDietitian,
	);
	const getCurrentDietitian = () => {
		const dietician = getCurrentDietician();
		return {
			fullname: dietician?.fullname ?? "DR",
			title: dietician?.title ?? "—",
			specialisation: dietician?.specialisation ?? "—",
			license: dietician?.license ?? "—",
			clinic: dietician?.clinic ?? "—",
			email: dietician?.email ?? "—",
		};
	};
	const weeklyMealsByPatient = useMealPlanStore(
		(state) => state.weeklyMealsByPatient,
	);

	const dietitian = getCurrentDietitian();
	const allPatients = getPatientsForCurrentDietitian();

	const filtered = search.trim()
		? allPatients.filter((p) =>
				p.patientName.toLowerCase().includes(search.toLowerCase()),
			)
		: allPatients;

	// Quick stats
	const totalPatients = allPatients.length;

	const activePlans = allPatients.filter((p) => {
		const week = weeklyMealsByPatient[p.id];
		if (!week) return false;
		return Object.values(week).some((day) =>
			Object.values(day).some((items) => items.length > 0),
		);
	}).length;

	const oneWeekAgo = new Date();
	oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
	const thisWeekVisits = allPatients.filter(
		(p) => p.lastVisit && new Date(p.lastVisit) >= oneWeekAgo,
	).length;

	const violations = allPatients.filter(
		(p) => p.allergies.length > 0 && weeklyMealsByPatient[p.id],
	).length;

	return (
		<div className="min-h-screen bg-background">
			<div className="max-w-5xl mx-auto px-4 py-8">
				<div className="flex items-start gap-6">
					{/* ── Left: patient list ────────────────────────────────── */}
					<div className="flex-1 min-w-0">
						<div className="flex items-center justify-between mb-5">
							<h1 className="text-2xl font-bold text-foreground">Patients</h1>
							<Button
								onClick={() => {
									clearPatient();
									navigate({ to: "/new-patient" });
								}}
							>
								<Plus size={15} />
								New patient
							</Button>
						</div>

						{/* Search */}
						<div className="relative mb-4">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
							<Input
								type="search"
								placeholder="Search patients..."
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								className="pl-9"
							/>
						</div>

						{/* List */}
						{allPatients.length === 0 ? (
							<div className="border border-border rounded-xl p-10 text-center">
								<p className="text-muted-foreground mb-4">No patients yet</p>
								<Button
									onClick={() => {
										clearPatient();
										navigate({ to: "/new-patient" });
									}}
								>
									<Plus size={15} />
									Create Patient
								</Button>
							</div>
						) : filtered.length === 0 ? (
							<div className="border border-border rounded-xl p-8 text-center">
								<p className="text-muted-foreground">
									No patients matching &ldquo;{search}&rdquo;
								</p>
							</div>
						) : (
							<div className="space-y-2">
								{filtered.map((patient) => (
									<PatientCard
										key={patient.id}
										patient={patient}
										onDelete={(id) => deletePatient(id)}
									/>
								))}
								<p className="text-xs text-center text-muted-foreground pt-2">
									Showing {filtered.length} of {allPatients.length} patient
									{allPatients.length !== 1 ? "s" : ""}
								</p>
							</div>
						)}
					</div>

					{/* ── Right: dietitian profile + stats ─────────────────── */}
					<div className="w-72 shrink-0 space-y-4">
						{/* Profile card */}
						<div className="border border-border rounded-xl p-5">
							<p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
								Dietitian Profile
							</p>
							<AvatarCircle name={dietitian?.fullname ?? "DR"} />
							<div className="text-center mt-3 mb-5">
								<p className="font-bold text-foreground">
									{dietitian?.fullname ?? "—"}
								</p>
								<p className="text-sm text-muted-foreground">
									{dietitian?.title}
								</p>
							</div>
							<div className="space-y-2 text-sm">
								{(
									[
										["Specialisation", dietitian?.specialisation],
										["License", dietitian?.license],
										["Clinic", dietitian?.clinic],
										["Email", dietitian?.email],
									] as [string, string | undefined][]
								).map(([label, value]) => (
									<div key={label} className="flex justify-between gap-2">
										<span className="text-muted-foreground">{label}</span>
										<span
											className={`font-medium text-right ${label === "Email" ? "text-primary" : "text-foreground"}`}
										>
											{value ?? "—"}
										</span>
									</div>
								))}
							</div>
						</div>

						{/* Quick stats card */}
						<div className="border border-border rounded-xl p-5">
							<p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
								Quick Stats
							</p>
							<div className="grid grid-cols-2 gap-3">
								<StatCard label="Total Patients" value={totalPatients} />
								<StatCard
									label="Active Plans"
									value={activePlans}
									valueClass="text-green-600"
								/>
								<StatCard label="This Week" value={thisWeekVisits} />
								<StatCard
									label="Violations"
									value={violations}
									valueClass="text-amber-500"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
