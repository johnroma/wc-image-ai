import { describe, expect, it } from 'vitest'
import { InvalidReferenceImageError } from '../demo/invalid-reference-image-error.mjs'

describe('image decode error boundary', () => {
  it('retains the public TypeError contract without retaining private causes', () => {
    const privateCause = new Error('synthetic-private-upload-details')
    const error = new InvalidReferenceImageError('Invalid reference image.', {
      cause: privateCause,
    })
    expect(error).toBeInstanceOf(TypeError)
    expect(error.message).toBe('Invalid reference image.')
    expect(error).not.toHaveProperty('cause')
    expect(error.stack).not.toContain(privateCause.message)
    expect(JSON.stringify(error)).not.toContain(privateCause.message)
  })
})
