import { useState } from "react";
import { login } from "@/utils/login";
import { signupUsers } from "@/utils/signup";
import { validateEmailAndPassword } from "@/utils/validateEmailAndPassword";

export default function RightSignupCard() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isLogin, setIsLogin] = useState(false);
	const [errors, setErrors] = useState({
		email: "",
		password: "",
	});

	const handleSubmit = () => {
		if (!email || !password) {
			alert("Fill all fields");
			return;
		}
		const { errors: updatedErrors, isValid } = validateEmailAndPassword(
			email,
			password,
			errors,
		);
		setErrors(updatedErrors);
		if (!isValid) {
			alert("Enter valid email and password (min 6 chars)");
			setIsLogin(false);
			return;
		}

		if (isLogin) {
			// 🔐 LOGIN
			const res = login(email, password);

			if (res.success) {
				window.location.href = "/home"; // 👉 redirect to home after login
			} else {
				alert("Invalid credentials ❌");
				setErrors({
					email: "Check your email",
					password: "Check your password",
				});
			}
		} else {
			// 📝 SIGNUP
			const res = signupUsers({
				email,
				password,
			});

			if (res.success) {
				setIsLogin(true); // 👉 switch to login after signup
			} else {
				alert(res.message);
				setErrors({
					email: res.message.includes("email") ? res.message : "",
					password: res.message.includes("password") ? res.message : "",
				});
			}
		}
	};

	return (
		<div className="flex flex-1 items-center justify-center bg-gray-50 p-6">
			<div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8 space-y-6">
				{/* Title */}
				<h2 className="text-2xl font-semibold text-center">
					{isLogin ? "Welcome Back 👋" : "Create Account ✨"}
				</h2>

				{/* Email */}
				<div>
					<input
						type="email"
						placeholder="Email"
						className={`w-full border px-3 py-2 rounded-md ${
							errors.email ? "border-red-500" : ""
						}`}
						value={email}
						onChange={(e) => setEmail(e.target.value)}
					/>
					{errors.email && (
						<p className="text-sm text-red-500 mt-1">{errors.email}</p>
					)}
				</div>

				{/* Password */}
				<div>
					<input
						type="password"
						placeholder="Password"
						className={`w-full border px-3 py-2 rounded-md ${
							errors.password ? "border-red-500" : ""
						}`}
						value={password}
						onChange={(e) => setPassword(e.target.value)}
					/>
					{errors.password && (
						<p className="text-sm text-red-500 mt-1">{errors.password}</p>
					)}
				</div>

				{/* Button */}
				<button
					onClick={handleSubmit}
					className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700"
				>
					{isLogin ? "Login" : "Sign Up"}
				</button>

				{/* Toggle */}
				<p className="text-center text-sm text-gray-500">
					{isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
					<span
						className="text-green-600 cursor-pointer hover:underline"
						onClick={() => {
							setIsLogin(!isLogin);
							setErrors({ email: "", password: "" });
							setEmail("");
							setPassword("");
						}}
					>
						{isLogin ? "Sign up" : "Login"}
					</span>
				</p>
			</div>
		</div>
	);
}
