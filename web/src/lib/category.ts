import type { CategoryTree } from "@/types/category"

export const findPathToNode = (
  nodes: CategoryTree[],
  targetId: number,
  currentPath: CategoryTree[] = [],
): CategoryTree[] | null => {
  for (const node of nodes) {
    if (node.id === targetId) return [...currentPath, node]
    if (node.subcategories && node.subcategories.length > 0) {
      const found = findPathToNode(node.subcategories, targetId, [
        ...currentPath,
        node,
      ])
      if (found) return found
    }
  }
  return null
}
