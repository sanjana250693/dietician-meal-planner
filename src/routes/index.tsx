import { createFileRoute, redirect } from "@tanstack/react-router";
import LeftIntroCard from "@/components/landingPage/left-intro-card";
import RightSignupCard from "@/components/landingPage/right-signup-card";
import { isAuthenticated } from "@/utils/signup";

export const Route = createFileRoute("/")({
	beforeLoad: () => {
		if (isAuthenticated()) {
			throw redirect({
				to: "/home", //stay on homepage if already authenticated
			});
		}
	},
	component: LandingSignupPage,
});

export default function LandingSignupPage() {
	return (
		<div className="min-h-screen flex">
			{/* 🌿 LEFT SIDE */}
			<LeftIntroCard />

			{/* 🔐 RIGHT SIDE */}
			<RightSignupCard />
		</div>
	);
}
