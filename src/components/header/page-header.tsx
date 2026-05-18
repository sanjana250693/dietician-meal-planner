import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Download, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Per-page config types ────────────────────────────────────────────────────

type BackLink = {
	label: string;
	to?: string;
	onClick?: () => void;
};

type ActionButton = {
	label: string;
	icon: "plus" | "save" | "export";
	onClick: () => void;
};

export type PageHeaderProps = {
	/** Small back-link row above the title. Omit on Home. */
	backLink?: BackLink;
	/** Large page title */
	title: string;
	/** Subtitle line below the title */
	subtitle?: string;
	/** Right-side CTA button. Omit when page has no header-level action. */
	action?: ActionButton;
};

// ─── Icon map ─────────────────────────────────────────────────────────────────

const ICONS = {
	plus: <Plus className="h-4 w-4" />,
	save: <FileText className="h-4 w-4" />,
	export: <Download className="h-4 w-4" />,
} as const;

// ─── Component ────────────────────────────────────────────────────────────────

export function PageHeader({
	backLink,
	title,
	subtitle,
	action,
}: PageHeaderProps) {
	const navigate = useNavigate();
	return (
		<div className="mb-6">
			{/* Back link row */}
			{backLink && (
				<Button
					variant="ghost"
					className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground p-0 h-auto mb-3"
					onClick={() =>
						backLink.onClick
							? backLink.onClick()
							: navigate({ to: backLink.to ?? "/" })
					}
				>
					<ArrowLeft className="h-3.5 w-3.5" />
					{backLink.label}
				</Button>
			)}

			{/* Title row */}
			<div className="flex items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold leading-tight">{title}</h1>
					{subtitle && (
						<p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
					)}
				</div>

				{action && (
					<Button
						type="button"
						onClick={action.onClick}
						className="shrink-0 gap-2"
					>
						{ICONS[action.icon]}
						{action.label}
					</Button>
				)}
			</div>
		</div>
	);
}
