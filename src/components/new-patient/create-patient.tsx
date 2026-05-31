import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { dietaryConstraints } from "@/data/constraints";
import { type Patient, usePatientStore } from "@/stores/storePatientData";
import { getCurrentDietician } from "@/utils/signup";

type AllergyKey = keyof typeof dietaryConstraints.allergies;

export function NewPatientForm() {
	const addPatient = usePatientStore((state) => state.addPatient);
	const updatePatient = usePatientStore((state) => state.updatePatient);
	const currentPatient = usePatientStore((state) => state.currentPatient);
	const navigate = useNavigate();

	const form = useForm({
		defaultValues: {
			patientName: currentPatient?.patientName ?? "",
			weightKg: currentPatient?.weightKg?.toString() ?? "",
			heightCm: currentPatient?.heightCm?.toString() ?? "",
			conditions: currentPatient?.conditions ?? ([] as string[]),
			allergies: currentPatient?.allergies ?? ([] as string[]),
		},
		onSubmit: async ({ value }) => {
			const newPatient: Patient = {
				// reuse existing id when editing, generate new one when creating
				id: currentPatient?.id ?? crypto.randomUUID(),
				patientName: value.patientName,
				weightKg: Number(value.weightKg),
				heightCm: Number(value.heightCm),
				conditions: value.conditions,
				allergies: value.allergies,
				lastVisit: new Date().toISOString().split("T")[0],
				role: "patient",
				dieticianId: getCurrentDietician()?.email ?? "unknown",
			};

			if (currentPatient) {
				updatePatient(newPatient);
			} else {
				addPatient(newPatient);
			}

			navigate({ to: "/meal-planner" });
		},
	});

	return (
		<Card>
			<CardHeader>
				<CardTitle>Create New Patient Profile</CardTitle>
				<CardDescription>
					Enter patient details and select active conditions
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}
					className="space-y-6"
				>
					{/* Patient Name */}
					<form.Field
						name="patientName"
						validators={{
							onChange: ({ value }) =>
								!value.trim() ? "Patient name is required" : undefined,
						}}
					>
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor={field.name}>Patient Name</Label>
								<Input
									id={field.name}
									placeholder="Enter patient name"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								{field.state.meta.isTouched &&
									field.state.meta.errors.length > 0 && (
										<p className="text-sm text-destructive">
											{field.state.meta.errors.join(", ")}
										</p>
									)}
							</div>
						)}
					</form.Field>

					{/* Weight */}
					<form.Field
						name="weightKg"
						validators={{
							onChange: ({ value }) => {
								if (!value) return "Weight is required";
								const n = Number(value);
								if (Number.isNaN(n) || n <= 0)
									return "Weight must be greater than 0";
								return undefined;
							},
						}}
					>
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor={field.name}>Weight (kg)</Label>
								<Input
									id={field.name}
									type="number"
									step="0.1"
									placeholder="Enter weight in kilograms"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								{field.state.meta.isTouched &&
									field.state.meta.errors.length > 0 && (
										<p className="text-sm text-destructive">
											{field.state.meta.errors.join(", ")}
										</p>
									)}
							</div>
						)}
					</form.Field>

					{/* Height */}
					<form.Field
						name="heightCm"
						validators={{
							onChange: ({ value }) => {
								if (!value) return "Height is required";
								const n = Number(value);
								if (Number.isNaN(n) || n <= 0)
									return "Height must be greater than 0";
								return undefined;
							},
						}}
					>
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor={field.name}>Height (cm)</Label>
								<Input
									id={field.name}
									type="number"
									step="0.1"
									placeholder="Enter height in centimeters"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								{field.state.meta.isTouched &&
									field.state.meta.errors.length > 0 && (
										<p className="text-sm text-destructive">
											{field.state.meta.errors.join(", ")}
										</p>
									)}
							</div>
						)}
					</form.Field>

					{/* Active Conditions */}
					<form.Field name="conditions">
						{(field) => (
							<div className="space-y-2">
								<Label>Active Conditions</Label>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
									{Object.entries(dietaryConstraints.conditions).map(
										([key, condition]) => (
											<div
												key={key}
												className="flex items-center gap-2 rounded-md border px-3 py-2 hover:bg-accent transition-colors"
											>
												<Checkbox
													id={`${field.name}-${key}`}
													checked={field.state.value.includes(key)}
													onCheckedChange={(checked) => {
														const next = checked
															? [...field.state.value, key]
															: field.state.value.filter((c) => c !== key);
														field.handleChange(next);
													}}
												/>
												<Label
													htmlFor={`${field.name}-${key}`}
													className="cursor-pointer font-normal mb-0"
												>
													{condition.display_name}
												</Label>
											</div>
										),
									)}
								</div>
							</div>
						)}
					</form.Field>

					{/* Allergies */}
					<form.Field name="allergies">
						{(field) => {
							const selected = field.state.value;

							const remove = (key: string) => {
								field.handleChange(selected.filter((a) => a !== key));
							};

							// accept string | null to match shadcn Select onValueChange type
							const add = (key: string | null) => {
								if (key && !selected.includes(key)) {
									field.handleChange([...selected, key]);
								}
							};

							const remaining = Object.entries(
								dietaryConstraints.allergies,
							).filter(([key]) => !selected.includes(key));

							return (
								<div className="space-y-2">
									<Label>Allergies</Label>

									{selected.length > 0 && (
										<div className="flex flex-wrap gap-2">
											{selected.map((key) => (
												<Badge
													key={key}
													variant="secondary"
													className="flex items-center gap-1 px-3 py-1 rounded-full"
												>
													{dietaryConstraints.allergies[key as AllergyKey]
														?.display_name ?? key}
													<button
														type="button"
														onClick={() => remove(key)}
														className="ml-1 hover:text-destructive transition-colors"
														aria-label={`Remove ${key} allergy`}
													>
														<X className="h-3 w-3" />
													</button>
												</Badge>
											))}
										</div>
									)}

									{remaining.length > 0 && (
										<Select onValueChange={add}>
											<SelectTrigger>
												<SelectValue placeholder="+ Add allergy" />
											</SelectTrigger>
											<SelectContent>
												{remaining.map(([key, allergy]) => (
													<SelectItem key={key} value={key}>
														{allergy.display_name}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}

									{remaining.length === 0 && selected.length > 0 && (
										<p className="text-xs text-muted-foreground">
											All allergies selected.
										</p>
									)}
								</div>
							);
						}}
					</form.Field>

					{/* Buttons */}
					<div className="flex gap-3 pt-2">
						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<Button type="submit" className="flex-1" disabled={!canSubmit}>
									{isSubmitting ? "Saving…" : "Save & Start Planning"}
								</Button>
							)}
						</form.Subscribe>
						<Button
							type="button"
							variant="outline"
							className="flex-1"
							onClick={() => navigate({ to: "/home" })}
						>
							Cancel
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
