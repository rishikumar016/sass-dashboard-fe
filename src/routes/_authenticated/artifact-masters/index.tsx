import { createFileRoute } from '@tanstack/react-router'
import { ArtifactMoldManagement } from '@/features/artifact-molds/ui'

export const Route = createFileRoute('/_authenticated/artifact-masters/')({
  component: ArtifactMoldManagement,
})

