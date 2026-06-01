import { useForm } from "@tanstack/react-form";
import { useId, useState } from "react";
import {
	loginSchema,
	signupSchema,
	specialisationOptions,
	titleOptions,
} from "@/utils/dietician-schema";
import { login } from "@/utils/login";
import { signupDieticians } from "@/utils/signup";

export default function RightSignupCard() {
	const [isLogin, setIsLogin] = useState(true);
	const [errorMessage, setErrorMessage] = useState("");

	const idFullname = useId();
	const idTitle = useId();
	const idSpecialisation = useId();
	const idLicense = useId();
	const idClinic = useId();
	const idPhonenumber = useId();
	const idEmail = useId();
	const idPassword = useId();

	const form = useForm({
		defaultValues: {
			fullname: "",
			title: "",
			specialisation: "",
			license: "",
			clinic: "",
			email: "",
			password: "",
			phonenumber: "+45",
		},

		validators: {
			onSubmit: ({ value }) => {
				const schema = isLogin ? loginSchema : signupSchema;
				const result = schema.safeParse(value);

				if (!result.success) {
					const fieldErrors = result.error.flatten().fieldErrors;

					const formattedErrors: Record<string, string> = {};

					for (const key in fieldErrors) {
						const msgs = fieldErrors[key as keyof typeof fieldErrors];
						if (msgs && msgs.length > 0) {
							formattedErrors[key] = msgs[0]; // 👈 ONLY FIRST ERROR
						}
					}
					return {
						fields: formattedErrors, // ✅ THIS is what TanStack expects
					};
				}
				return undefined;
			},
		},

		onSubmit: async ({ value }) => {
			try {
				if (isLogin) {
					const res = await login(value.email, value.password);
					if (res.success) {
						window.location.href = "/home";
					} else {
						setErrorMessage("Invalid email or password. Please try again.");
						return;
					}
				} else {
					const res = await signupDieticians({
						fullname: value.fullname,
						title: value.title,
						specialisation: value.specialisation,
						license: value.license,
						clinic: value.clinic,
						phonenumber: value.phonenumber,
						email: value.email,
						password: value.password,
						role: "dietitian",
					});

					if (res.success) {
						const loginRes = await login(value.email, value.password);
						if (loginRes.success) window.location.href = "/home";
					} else {
						setErrorMessage(res.message);
						return;
					}
				}
			} finally {
				form.reset();
			}
		},
	});

	return (
		<>
			{errorMessage && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
					<div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
						<h3 className="text-lg font-semibold text-red-600 mb-2">Error</h3>
						<p className="text-gray-700 mb-4">{errorMessage}</p>
						<button
							type="button"
							onClick={() => setErrorMessage("")}
							className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition"
						>
							Close
						</button>
					</div>
				</div>
			)}
			<div className="flex flex-1 items-center justify-center bg-gray-50 p-6">
				<div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8 space-y-6">
					{/* Toggle */}
					<p className="text-center text-gray-500">
						{isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
						<button
							type="button"
							className="text-green-600 cursor-pointer hover:underline bg-transparent border-none p-0 font-inherit"
							onClick={() => {
								setIsLogin((prev) => !prev);
								setTimeout(() => {
									form.reset();
								}, 0);
							}}
						>
							{isLogin ? "Sign up" : "Login"}
						</button>
					</p>
					{/* Main Title */}
					<h2 className="text-2xl font-semibold text-center">
						{isLogin ? "Welcome Back 👋" : "Create Account ✨"}
					</h2>

					<form
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
						className="space-y-4"
					>
						{/* Fullname (only signup) */}
						{!isLogin && (
							<form.Field name="fullname">
								{(field) => {
									const error = field.state.meta.errors?.[0];
									error;
									return (
										<div>
											<label
												htmlFor={idFullname}
												className="block text-sm font-medium text-gray-700 mb-1"
											>
												Full Name
											</label>
											<input
												id={idFullname}
												value={field.state.value}
												onChange={(e) => field.handleChange(e.target.value)}
												className="w-full border px-3 py-2 rounded-md"
											/>
											{error && <p className="text-red-500 text-sm">{error}</p>}
										</div>
									);
								}}
							</form.Field>
						)}
						{/* TITLE (only signup) */}
						{!isLogin && (
							<form.Field name="title">
								{(field) => {
									const error = field.state.meta.errors?.[0];
									return (
										<div>
											<label
												htmlFor={idTitle}
												className="block text-sm font-medium text-gray-700 mb-1"
											>
												Title
											</label>
											<select
												id={idTitle}
												value={field.state.value}
												onChange={(e) => field.handleChange(e.target.value)}
												className="w-full border px-3 py-2 rounded-md bg-white text-gray-900 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-green-500"
											>
												<option value="">Select title</option>
												{titleOptions.map((t) => (
													<option key={t} value={t}>
														{t}
													</option>
												))}
											</select>
											{error && <p className="text-red-500 text-sm">{error}</p>}
										</div>
									);
								}}
							</form.Field>
						)}

						{/* SPECIALISATION (only signup) */}
						{!isLogin && (
							<form.Field name="specialisation">
								{(field) => {
									const error = field.state.meta.errors?.[0];
									return (
										<div>
											<label
												htmlFor={idSpecialisation}
												className="block text-sm font-medium text-gray-700 mb-1"
											>
												Specialisation
											</label>
											<select
												id={idSpecialisation}
												value={field.state.value}
												onChange={(e) => field.handleChange(e.target.value)}
												className="w-full border px-3 py-2 rounded-md bg-white text-gray-900 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-green-500"
											>
												<option value="">Select specialisation</option>
												{specialisationOptions.map((s) => (
													<option key={s} value={s}>
														{s}
													</option>
												))}
											</select>
											{error && <p className="text-red-500 text-sm">{error}</p>}
										</div>
									);
								}}
							</form.Field>
						)}

						{/* LICENSE (only signup) */}
						{!isLogin && (
							<form.Field name="license">
								{(field) => {
									const error = field.state.meta.errors?.[0];
									return (
										<div>
											<label
												htmlFor={idLicense}
												className="block text-sm font-medium text-gray-700 mb-1"
											>
												License Number
											</label>
											<input
												id={idLicense}
												value={field.state.value}
												onChange={(e) => field.handleChange(e.target.value)}
												className="w-full border px-3 py-2 rounded-md"
											/>
											{error && <p className="text-red-500 text-sm">{error}</p>}
										</div>
									);
								}}
							</form.Field>
						)}

						{/* CLINIC (only signup) */}
						{!isLogin && (
							<form.Field name="clinic">
								{(field) => {
									const error = field.state.meta.errors?.[0];
									return (
										<div>
											<label
												htmlFor={idClinic}
												className="block text-sm font-medium text-gray-700 mb-1"
											>
												Clinic Name
											</label>
											<input
												id={idClinic}
												value={field.state.value}
												onChange={(e) => field.handleChange(e.target.value)}
												className="w-full border px-3 py-2 rounded-md"
											/>
											{error && <p className="text-red-500 text-sm">{error}</p>}
										</div>
									);
								}}
							</form.Field>
						)}

						{/* PHONE (only signup) */}
						{!isLogin && (
							<form.Field name="phonenumber">
								{(field) => {
									const error = field.state.meta.errors?.[0];
									return (
										<div>
											<label
												htmlFor={idPhonenumber}
												className="block text-sm font-medium text-gray-700 mb-1"
											>
												Phone Number
											</label>
											<div className="flex items-center border rounded-md px-3">
												<span className="text-gray-500 select-none">+45</span>

												<input
													id={idPhonenumber}
													value={field.state.value.replace("+45", "")}
													onChange={(e) => {
														const digits = e.target.value
															.replace(/\D/g, "")
															.slice(0, 8);
														field.handleChange(`+45${digits}`);
													}}
													className="flex-1 py-2 outline-none"
												/>
											</div>

											{error && <p className="text-red-500 text-sm">{error}</p>}
										</div>
									);
								}}
							</form.Field>
						)}

						{/* EMAIL */}
						<form.Field name="email">
							{(field) => {
								const error = field.state.meta.errors?.[0];
								return (
									<div>
										<label
											htmlFor={idEmail}
											className="block text-sm font-medium text-gray-700 mb-1"
										>
											Email
										</label>
										<input
											id={idEmail}
											value={field.state.value}
											onChange={(e) => field.handleChange(e.target.value)}
											className="w-full border px-3 py-2 rounded-md"
										/>
										{error && <p className="text-red-500 text-sm">{error}</p>}
									</div>
								);
							}}
						</form.Field>

						{/* PASSWORD */}
						<form.Field name="password">
							{(field) => {
								const error = field.state.meta.errors?.[0];
								return (
									<div>
										<label
											htmlFor={idPassword}
											className="block text-sm font-medium text-gray-700 mb-1"
										>
											Password
										</label>
										<input
											id={idPassword}
											type="password"
											value={field.state.value}
											onChange={(e) => field.handleChange(e.target.value)}
											className="w-full border px-3 py-2 rounded-md"
										/>
										{error && <p className="text-red-500 text-sm">{error}</p>}
									</div>
								);
							}}
						</form.Field>
						{/* SUBMIT */}
						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<button
									type="submit"
									disabled={isSubmitting || !canSubmit}
									className="w-full bg-green-600 text-white py-2 rounded disabled:bg-gray-400"
								>
									{isSubmitting
										? "Processing..."
										: isLogin
											? "Login"
											: "Sign Up"}
								</button>
							)}
						</form.Subscribe>
					</form>
				</div>
			</div>
		</>
	);
}
