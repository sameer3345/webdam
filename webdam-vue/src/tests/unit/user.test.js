import { describe, it, expect } from 'vitest'
import { createUserModel, USER_ROLES } from '../../models/user.js'

const validInput = {
  username: 'sameer',
  role: 'monitor'
}

describe('createUserModel', () => {
  it('returns a valid user object', () => {
    const user = createUserModel(validInput)
    expect(user.username).toBe('sameer')
    expect(user.role).toBe('monitor')
  })

  it('accepts all valid roles', () => {
    Object.values(USER_ROLES).forEach(role => {
      const user = createUserModel({ username: 'test', role })
      expect(user.role).toBe(role)
    })
  })

  it('throws if username is missing', () => {
    const { username, ...rest } = validInput
    expect(() => createUserModel(rest)).toThrow('username is required')
  })

  it('throws if role is missing', () => {
    const { role, ...rest } = validInput
    expect(() => createUserModel(rest)).toThrow('role is required')
  })

  it('throws if role is invalid', () => {
    expect(() => createUserModel({ username: 'sameer', role: 'superuser' }))
      .toThrow('role must be one of:')
  })
})