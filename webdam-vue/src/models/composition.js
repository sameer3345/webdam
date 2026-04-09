export function createCompositionModel({ title }) {
  if (!title) throw new Error('title is required')

  return {
    title
  }
}
