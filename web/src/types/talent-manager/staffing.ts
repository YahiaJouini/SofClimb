import type { CollaboratorTiny } from "../collaborator"

/**
 * Collaborator eligible for a specific role.
 * Has passed both DB-level constraints:
 *   - Not already assigned to the target role.
 *   - Has sufficient remaining weekly capacity.
 */
export type RoleCandidate = CollaboratorTiny & {
  mobility_status: string | null
  available_hours: number
  current_load_hours: number
}

/**
 * Candidate ranked by skill-match percentage and enriched with
 * an LLM-generated justification. Returned by the AI recommendation endpoint.
 */
export type AIStaffingCandidate = RoleCandidate & {
  match_percentage: number
  matched_skill_count: number
  required_skill_count: number
  ai_justification: string
}

/** Response envelope for GET /roles/{role_id}/ai-recommend */
export type AIStaffingResponse = {
  candidates: AIStaffingCandidate[]
}

/** Individual applicant ranking from on-demand AI analysis */
export type ApplicantRankingDetail = {
  application_id: number
  match_score: number
  missing_critical_skills: string[]
  justification: string
}

/** Response envelope for POST /roles/{role_id}/rank-applications */
export type ApplicantRankingResponse = {
  rankings: ApplicantRankingDetail[]
}
