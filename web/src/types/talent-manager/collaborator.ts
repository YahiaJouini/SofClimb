/**
 * HR-specific re-exports of shared profile types.
 *
 * CollaboratorTiny and CollaboratorProfile previously lived here but are now
 * consolidated in @/types/profile.ts. These re-exports preserve backward
 * compatibility for any HR-specific code that hasn't migrated yet.
 */
export type { ProfilePreview as CollaboratorTiny } from "../profile"
export type { ProfileFull as CollaboratorProfile } from "../profile"
