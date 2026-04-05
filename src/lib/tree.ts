import { containerAllowsChild, createLayoutNode, createNode, isContainerType } from './schema'
import type { BuilderNode, FieldType } from './types'

export const ROOT_DROP_ZONE = 'root-drop-zone'

export const createDropZoneId = (nodeId: string) => `drop-zone:${nodeId}`

export const parseDropZoneId = (value: string | null | undefined) => {
  if (!value) {
    return null
  }

  if (value === ROOT_DROP_ZONE) {
    return ROOT_DROP_ZONE
  }

  if (value.startsWith('drop-zone:')) {
    return value.slice('drop-zone:'.length)
  }

  return null
}

export const findNode = (nodes: BuilderNode[], nodeId: string | null): BuilderNode | null => {
  if (!nodeId) {
    return null
  }

  for (const node of nodes) {
    if (node.id === nodeId) {
      return node
    }

    const nested = findNode(node.children, nodeId)
    if (nested) {
      return nested
    }
  }

  return null
}

export const findNodePath = (nodes: BuilderNode[], nodeId: string | null): BuilderNode[] => {
  if (!nodeId) {
    return []
  }

  for (const node of nodes) {
    if (node.id === nodeId) {
      return [node]
    }

    const nested = findNodePath(node.children, nodeId)
    if (nested.length) {
      return [node, ...nested]
    }
  }

  return []
}

export const updateNode = (nodes: BuilderNode[], nodeId: string, patch: Partial<BuilderNode>): BuilderNode[] =>
  nodes.map((node) => {
    if (node.id === nodeId) {
      return { ...node, ...patch }
    }

    if (node.children.length === 0) {
      return node
    }

    return {
      ...node,
      children: updateNode(node.children, nodeId, patch),
    }
  })

export const deleteNode = (nodes: BuilderNode[], nodeId: string): BuilderNode[] =>
  nodes
    .filter((node) => node.id !== nodeId)
    .map((node) => ({
      ...node,
      children: deleteNode(node.children, nodeId),
    }))

export const appendNode = (nodes: BuilderNode[], parentId: string | null, node: BuilderNode): BuilderNode[] => {
  if (!parentId || parentId === ROOT_DROP_ZONE) {
    return node.type === 'layout' ? nodes : [...nodes, node]
  }

  return nodes.map((item) => {
    if (item.id === parentId) {
      if (!isContainerType(item.type) || !containerAllowsChild(item.type, node.type)) {
        return item
      }

      return {
        ...item,
        children: [...item.children, node],
      }
    }

    if (item.children.length === 0) {
      return item
    }

    return {
      ...item,
      children: appendNode(item.children, parentId, node),
    }
  })
}

export const canDropInside = (nodes: BuilderNode[], parentId: string | null, childType: FieldType) => {
  if (!parentId || parentId === ROOT_DROP_ZONE) {
    return childType !== 'layout'
  }

  const parent = findNode(nodes, parentId)

  if (!parent || !isContainerType(parent.type)) {
    return false
  }

  return containerAllowsChild(parent.type, childType)
}

const removeNodeWithRef = (
  nodes: BuilderNode[],
  nodeId: string,
): { nodes: BuilderNode[]; removed: BuilderNode | null } => {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index]

    if (node.id === nodeId) {
      return {
        nodes: [...nodes.slice(0, index), ...nodes.slice(index + 1)],
        removed: node,
      }
    }

    if (node.children.length > 0) {
      const nested = removeNodeWithRef(node.children, nodeId)
      if (nested.removed) {
        return {
          nodes: [
            ...nodes.slice(0, index),
            { ...node, children: nested.nodes },
            ...nodes.slice(index + 1),
          ],
          removed: nested.removed,
        }
      }
    }
  }

  return { nodes, removed: null }
}

export const moveNodeToContainer = (nodes: BuilderNode[], nodeId: string, parentId: string | null): BuilderNode[] => {
  const extracted = removeNodeWithRef(nodes, nodeId)
  if (!extracted.removed) {
    return nodes
  }

  if (!canDropInside(extracted.nodes, parentId, extracted.removed.type)) {
    return nodes
  }

  return appendNode(extracted.nodes, parentId, extracted.removed)
}

export const reorderSiblings = (nodes: BuilderNode[], activeId: string, overId: string): BuilderNode[] => {
  const reorder = (list: BuilderNode[]): BuilderNode[] => {
    const activeIndex = list.findIndex((item) => item.id === activeId)
    const overIndex = list.findIndex((item) => item.id === overId)

    if (activeIndex === -1 || overIndex === -1) {
      return list.map((item) => ({
        ...item,
        children: reorder(item.children),
      }))
    }

    const next = [...list]
    const [moved] = next.splice(activeIndex, 1)
    next.splice(overIndex, 0, moved)
    return next
  }

  return reorder(nodes)
}

export const moveNodeWithinSiblings = (nodes: BuilderNode[], nodeId: string, direction: -1 | 1): BuilderNode[] => {
  const move = (list: BuilderNode[]): BuilderNode[] => {
    const index = list.findIndex((item) => item.id === nodeId)

    if (index !== -1) {
      const nextIndex = index + direction
      if (nextIndex < 0 || nextIndex >= list.length) {
        return list
      }

      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(nextIndex, 0, item)
      return next
    }

    return list.map((item) => ({
      ...item,
      children: move(item.children),
    }))
  }

  return move(nodes)
}

export const moveNodeRelative = (
  nodes: BuilderNode[],
  movingId: string,
  targetId: string,
  position: 'before' | 'after',
): BuilderNode[] => {
  const move = (list: BuilderNode[]): BuilderNode[] => {
    const movingIndex = list.findIndex((item) => item.id === movingId)
    const targetIndex = list.findIndex((item) => item.id === targetId)

    if (movingIndex !== -1 && targetIndex !== -1) {
      if (movingIndex === targetIndex) {
        return list
      }

      const next = [...list]
      const [movingItem] = next.splice(movingIndex, 1)
      const adjustedTargetIndex = next.findIndex((item) => item.id === targetId)
      const insertIndex = position === 'before' ? adjustedTargetIndex : adjustedTargetIndex + 1
      next.splice(insertIndex, 0, movingItem)
      return next
    }

    return list.map((item) => ({
      ...item,
      children: move(item.children),
    }))
  }

  return move(nodes)
}

export const moveNodeToEdge = (nodes: BuilderNode[], nodeId: string, edge: 'start' | 'end'): BuilderNode[] => {
  const move = (list: BuilderNode[]): BuilderNode[] => {
    const index = list.findIndex((item) => item.id === nodeId)

    if (index !== -1) {
      const next = [...list]
      const [item] = next.splice(index, 1)

      if (edge === 'start') {
        next.unshift(item)
      } else {
        next.push(item)
      }

      return next
    }

    return list.map((item) => ({
      ...item,
      children: move(item.children),
    }))
  }

  return move(nodes)
}

export const createNodeForPalette = (type: Exclude<FieldType, 'layout'>) => {
  const node = createNode(type)

  if (type === 'flexible_content') {
    node.children = [createLayoutNode()]
  }

  return node
}
