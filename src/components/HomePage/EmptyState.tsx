import { Button } from "@base-ui/react/button";
import { useNavigate } from "@tanstack/react-router";
import { Plus, User } from "lucide-react";

export default function EmptyState() {
	const navigate = useNavigate();

	return (
		<div className="bg-white border border-gray-200 rounded-xl p-10 flex items-center justify-center">
			<div className="flex flex-col items-center text-center">
				<User className="w-14 h-14 text-gray-300 mb-4" />

				<h2 className="text-lg font-medium text-gray-900 mb-1">
					No patients yet
				</h2>

				<p className="text-gray-500 mb-6">
					Get started by creating your first patient profile
				</p>

				<Button
					className="bg-black text-white flex h-10 px-4 py-2 rounded-lg items-center gap-2 cursor-pointer hover:opacity-90"
					onClick={() => navigate({ to: "/new-patient/create-patient" })}
				>
					<Plus size={16} />
					Create Patient
				</Button>
			</div>
		</div>
	);
}
