import { useEducation } from "@/hooks/queries/collaborator/useEducation";

export default function Education() {
  const { data: items, isLoading, isError } = useEducation();

  if (isLoading) {
    return <div className="p-4 text-sm text-zinc-500">Loading...</div>;
  }

  if (isError) {
    return <div className="p-4 text-sm text-red-500">Something went wrong</div>;
  }


  return (
    <div className="divide-y divide-zinc-100"></div>
  );
}