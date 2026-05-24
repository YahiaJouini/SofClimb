import z from "zod"
import { MobilityStatus } from "@/types/collaborator"

export const CollaboratorProfileSchema = z.object({
  bio: z.string().optional().or(z.literal("")),
  mobility_status: z.nativeEnum(MobilityStatus).optional(),
})

export type CollaboratorProfileSchemaType = z.infer<
  typeof CollaboratorProfileSchema
>

export const COLLABORATOR_PROFILE_INITIAL_VALUES: CollaboratorProfileSchemaType =
  {
    bio: "",
    mobility_status: undefined,
  }
