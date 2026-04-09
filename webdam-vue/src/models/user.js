export const USER_ROLES = {
  MONITOR: 'monitor',
  ANALYST: 'analyst',
  ADMIN:   'admin'
}

export function createUserModel({ username, role }) {
  if (!username) throw new Error('username is required')
  if (!role)     throw new Error('role is required')

  const validRoles = Object.values(USER_ROLES)
  if (!validRoles.includes(role)) {
    throw new Error(`role must be one of: ${validRoles.join(', ')}`)
  }

  return {
    username,
    role
  }
}
