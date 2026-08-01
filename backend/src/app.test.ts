import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import request from 'supertest'
import { createApp } from './app.js'

describe('COVID-19 Analytics API', () => {
  const app = createApp()

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health').expect(200)
    assert.equal(res.body.status, 'ok')
  })

  it('rejects login with missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({}).expect(400)
    assert.match(res.body.error, /required/)
  })

  it('registers, logs in and hits a protected route', async () => {
    const email = `user-${Date.now()}@example.com`
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email, name: 'Test User', password: 'secret123' })
      .expect(201)
    assert.ok(reg.body.token)
    assert.equal(reg.body.user.email, email)

    const login = await request(app).post('/api/auth/login').send({ email, password: 'secret123' }).expect(200)
    assert.ok(login.body.token)

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200)
    assert.equal(me.body.user.name, 'Test User')
  })

  it('requires auth for favorites', async () => {
    await request(app).get('/api/user/favorites').expect(401)
  })

  it('returns 404 for an unknown country', async () => {
    // Unknown country IDs surface as a friendly 404 JSON error, not a crash.
    const res = await request(app).get('/api/countries/definitely-not-a-country-xyz').expect(404)
    assert.match(res.body.error, /not found/i)
  })
})
