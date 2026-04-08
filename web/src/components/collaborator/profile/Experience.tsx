import { useExperiences } from "@/hooks/queries/collaborator/useExperiences";
import ExperienceItem from "./ExperienceItem";

export default function Experience() {
  const { data: items, isLoading, isError } = useExperiences();

  if (isLoading) {
    return <div className="p-4 text-sm text-zinc-500">Loading...</div>;
  }

  if (isError) {
    return <div className="p-4 text-sm text-red-500">Something went wrong</div>;
  }

  if (!items || items.length === 0) {
    return <div className="p-4 text-sm text-zinc-500">No experiences found</div>;
  }

  return (
    <div className="divide-y divide-zinc-100">
      {items.map((exp) => (
        <ExperienceItem key={exp.id} experience={exp} />
      ))}
    </div>
  );
}