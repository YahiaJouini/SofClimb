import { formatDate } from "@/lib/helpers";
import type { Experience } from "@/types/collaborator";
import { Pencil } from "lucide-react";

type Props = {
  experience: Experience;
};

export default function ExperienceItem({ experience }: Props) {
  const endLabel = experience.is_current
    ? "Present"
    : experience.end_date
    ? formatDate(experience.end_date)
    : "Present";

  return (
    <div className="group py-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base font-semibold tracking-wide uppercase text-zinc-900 leading-tight">
          {experience.role}
        </h2>
        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700 shrink-0">
          <Pencil className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium text-zinc-800">
          {experience.company}
        </span>
        {experience.company_address && (
          <span className="text-sm text-zinc-400">
            {experience.company_address}
          </span>
        )}
        <span className="text-xs text-zinc-400 font-mono tracking-tight ml-auto">
          {formatDate(experience.start_date)} — {endLabel}
        </span>
      </div>

      {experience.company_website && (
        
          <a href={experience.company_website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-zinc-400 hover:text-zinc-700 underline underline-offset-2 w-fit"
        >
          {experience.company_website}
        </a>
      )}

      {experience.description && (
        <p className="text-sm text-zinc-500 leading-relaxed">
          {experience.description}
        </p>
      )}
    </div>
  );
}