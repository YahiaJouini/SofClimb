import { useExperiences } from "@/hooks/queries/collaborator/useExperiences";
import ExperienceItem from "./ExperienceItem";
import type { Experience } from "@/types/collaborator";

export default function Experience() {
  const { data: items, isLoading, isError } = useExperiences();

  if (isLoading) {
    return <div className="p-4 text-sm text-zinc-500">Loading...</div>;
  }

  if (isError) {
    return <div className="p-4 text-sm text-red-500">Something went wrong</div>;
  }

  //TODO! to be deleted
  const displayItems = items && items.length > 0 ? items : [
    {
      id: "mock-id-123",
      collaborator_id: "collab-id-123",
      role: "Senior Software Engineer",
      company: "Tech Corp",
      start_date: "2020-01-01T00:00:00.000Z",
      is_current: true,
      description: "Led the development of scalable microservices architecture.",
    }
  ] as Experience;

  return (
    <div className="divide-y divide-zinc-100">
      {displayItems.map((exp) => (
        <ExperienceItem key={exp.id} experience={exp} />
      ))}
    </div>
  );
}