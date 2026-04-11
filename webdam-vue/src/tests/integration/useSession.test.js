import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useSession } from '../../composables/useSession.js'

vi.mock('../../services/api.js', () => ({
  getSessions: vi.fn(),
  createSession: vi.fn()
}))

vi.mock('../../composables/useUser.js', () => ({
  useUser: () => ({
    currentUser: { value: { username: 'sameer', role: 'monitor' } }
  })
}))

import { getSessions, createSession } from '../../services/api.js'

describe('useSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loadSessions populates sessions from the API', async () => {
    getSessions.mockResolvedValue([
      { id: 1, title: 'Session 01', status: 'Active' }
    ])

    const { sessions, loadSessions } = useSession()
    await loadSessions()

    expect(sessions.value).toHaveLength(1)
    expect(sessions.value[0].title).toBe('Session 01')
  })

  it('addSession calls createSession with a valid session object', async () => {
    getSessions.mockResolvedValue([])
    createSession.mockResolvedValue({})

    const { addSession } = useSession()
    await addSession({
      versionId: 1,
      compositionId: 1,
      location: 'Studio A',
      type: 'Rehearsal',
      midiFileId: null
    })

    expect(createSession).toHaveBeenCalledOnce()
    const calledWith = createSession.mock.calls[0][0]
    expect(calledWith.host).toBe('sameer')
    expect(calledWith.status).toBe('Active')
    expect(calledWith.title).toBe('Session 01')
  })

    it('addSession reloads sessions after creating', async () => {
    getSessions.mockResolvedValue([])
    createSession.mockResolvedValue({})

    const { addSession } = useSession()
    await addSession({
        versionId: 1,
        compositionId: 1,
        location: 'Studio A',
        type: 'Rehearsal',
        midiFileId: null
    })

    expect(getSessions).toHaveBeenCalled()
    })
})