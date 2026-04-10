import { describe, it, expect } from 'vitest'
import { createCompositionModel } from '../../models/composition.js'

describe('createCompositionModel', () => {
  it('returns a valid composition object', () => {
    const composition = createCompositionModel({ title: 'Book of Water' })
    expect(composition.title).toBe('Book of Water')
  })

  it('throws if title is missing', () => {
    expect(() => createCompositionModel({})).toThrow('title is required')
  })
})