import { createFileRoute } from "@tanstack/react-router";
import LeftIntroCard from "@/components/landingPage/left-intro-card";
import RightSignupCard from "@/components/landingPage/right-signup-card";

export const Route = createFileRoute("/")({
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
