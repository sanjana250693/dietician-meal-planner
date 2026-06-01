import { Link } from "@tanstack/react-router";
import { logout } from "@/utils/login";
import { getCurrentDietician, isAuthenticated } from "@/utils/signup";

export default function Header() {
	const dietician = isAuthenticated() ? getCurrentDietician() : null;

	return (
		<header className="bg-primary text-primary-foreground shadow-sm">
			<div className="mx-auto flex h-14 max-w-5xl items-center px-4 gap-4">
				{/* Logo + App name */}
				<Link
					to="/home"
					className="flex items-center gap-2 font-bold text-base text-primary-foreground hover:opacity-90 transition-opacity"
				>
					<span className="text-xl">🥗</span>
					<span>Smart Dietitian Meal Planner</span>
				</Link>

				{/* Right side */}
				{dietician && (
					<nav className="ml-auto flex items-center gap-4">
						<span className="text-sm font-medium text-primary-foreground/90">
							Hi, {dietician.fullname}
						</span>
						<button
							type="button"
							onClick={logout}
							className="text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground border border-primary-foreground/30 hover:border-primary-foreground/60 rounded-md px-3 py-1 transition-colors"
						>
							Logout
						</button>
					</nav>
				)}
			</div>
		</header>
	);
}
