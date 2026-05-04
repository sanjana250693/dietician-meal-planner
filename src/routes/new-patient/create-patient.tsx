import { useForm } from "@tanstack/react-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dietaryConstraints } from "@/data/constraints";
import { usePatientStore } from "@/stores/storePatientData";
import { generateId, type Patient, savePatient } from "@/utils/savePatient";

type ConditionKey = keyof typeof dietaryConstraints.conditions;
type AllergyKey = keyof typeof dietaryConstraints.allergies;

export const Route = createFileRoute("/new-patient/create-patient")({
	component: NewPatientForm,
});

export function NewPatientForm() {
	//create Patient data to Zustand store
	const setPatient = usePatientStore((state) => state.setPatient);

	const navigate = useNavigate();
	const form = useForm({
		defaultValues: {
			patientName: "",
			weightKg: "",
			heightCm: "",
			conditions: [] as string[],
			allergies: [] as string[],
		},
		onSubmit: async ({ value }) => {
			const conditionDisplayNames = value.conditions.map(
				(key) =>
					dietaryConstraints.conditions[key as ConditionKey].display_name,
			);

			const allergyDisplayNames = value.allergies.map((key) => {
				return dietaryConstraints.allergies[key as AllergyKey].display_name;
			});

			const newPatient: Patient = {
				id: generateId(),
				patientName: value.patientName,
				weightKg: Number(value.weightKg),
				heightCm: Number(value.heightCm),
				conditions: conditionDisplayNames,
				allergies: allergyDisplayNames,
			};

			// ✅ SAVE TO LOCALSTORAGE
			savePatient(newPatient);

			setPatient(newPatient);

			console.log("Saved patient:", newPatient);

			// ✅ Navigate after saving
			navigate({ to: "/meal-planner" });
		},
	});
	return (
		<div className="mx-auto max-w-3xl p-6">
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
						<form.Field name="patientName">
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
									{field.state.meta.errors.length > 0 && (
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
									{field.state.meta.errors.length > 0 && (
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
									{field.state.meta.errors.length > 0 && (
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
									<Label htmlFor={field.name}>Active Conditions</Label>
									<div className="space-y-1">
										{Object.entries(dietaryConstraints.conditions).map(
											([key, condition]) => (
												<div key={key} className="flex items-center space-x-2">
													<input
														type="checkbox"
														id={"${field.name}-${key}"} // ✅ FIXED
														checked={field.state.value.includes(key)} // ✅ use key
														onChange={(e) => {
															const newValue = e.target.checked
																? [...field.state.value, key]
																: field.state.value.filter((c) => c !== key);

															field.handleChange(newValue);
														}}
													/>
													<Label
														htmlFor={`${field.name}-${key}`} // ✅ FIXED
														className="mb-0"
													>
														{condition.display_name} {/* ✅ show label */}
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

								const toggle = (key: string) => {
									const newValue = selected.includes(key)
										? selected.filter((a) => a !== key)
										: [...selected, key];

									field.handleChange(newValue);
								};

								return (
									<div className="space-y-2">
										<Label>Allergies</Label>

										{/* 🔷 Input container */}
										<div className="border rounded-md p-2 flex flex-wrap gap-2 items-center min-h-[42px]">
											{/* 🔷 Selected chips */}
											{selected.map((key) => (
												<div
													key={key}
													className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full text-sm"
												>
													<span>
														{
															dietaryConstraints.allergies[key as AllergyKey]
																?.display_name
														}
													</span>

													<button
														type="button"
														onClick={() => toggle(key)}
														className="text-gray-500 hover:text-red-500"
													>
														×
													</button>
												</div>
											))}

											{/* 🔷 "Add more" dropdown */}
											<select
												className="flex-1 min-w-[120px] outline-none bg-transparent"
												value=""
												onChange={(e) => {
													if (e.target.value) {
														toggle(e.target.value);
														e.target.value = "";
													}
												}}
											>
												<option value="">+ Add more</option>

												{Object.entries(dietaryConstraints.allergies)
													.filter(([key]) => !selected.includes(key))
													.map(([key, allergy]) => (
														<option key={key} value={key}>
															{allergy.display_name}
														</option>
													))}
											</select>
										</div>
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
									<Button
										type="submit"
										className="flex-1"
										disabled={!canSubmit}
									>
										{isSubmitting ? "Saving…" : "Save & Start Planning"}
									</Button>
								)}
							</form.Subscribe>
							<Button
								type="button"
								className="flex-1"
								onClick={() => {
									// TODO: reset form state if needed
									console.log(
										"To be Implemented: navigate back to home or clear form",
									);
								}}
							>
								Cancel
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
