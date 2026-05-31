import { Link } from "@tanstack/react-router";
import { logout } from "@/utils/login";
import { getCurrentDietician, isAuthenticated } from "@/utils/signup";

export default function Header() {
	return (
		<header className="border-b bg-background">
			<div className="mx-auto flex h-14 max-w-5xl items-center px-4">
				<nav className="ml-8 flex gap-4">
					<Link
						to="/home"
						className="text-sm text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground"
					>
						{isAuthenticated() ? "Home" : ""}
					</Link>
				</nav>

				<nav className="ml-auto flex gap-4">
					<div className="font-weight-bold">
						{isAuthenticated() ? `Hi, ${getCurrentDietician()?.fullname}` : ""}
					</div>
					<button
						type="button"
						onClick={logout}
						className="text-sm text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground"
					>
						{isAuthenticated() ? "Logout" : ""}
					</button>
				</nav>
			</div>
		</header>
	);
}
