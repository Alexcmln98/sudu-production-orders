const request = require('supertest');
const app = require('../app');

// ---------- Log in ONCE before all tests, and keep the key card ----------
let token;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username: 'manager', password: 'sudu2026' });
  token = res.body.token;
});

// The header every protected request needs
const auth = () => ({ Authorization: `Bearer ${token}` });

// Helper: create an order (logged in)
function createOrder(overrides = {}) {
  return request(app)
    .post('/api/orders')
    .set(auth())
    .send({ productName: 'Bearing 6204', quantity: 300, dueDate: '2099-12-31', ...overrides });
}

// ---------- NEW: security tests ----------
describe('Authentication', () => {

  test('blocks order routes without a token (401)', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });

  test('rejects a wrong password with a vague message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'manager', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Invalid username or password');
  });

  test('rejects a tampered token', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set({ Authorization: `Bearer ${token}x` });
    expect(res.status).toBe(401);
  });

  test('login returns a token and the user, but never the password hash', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'manager', password: 'sudu2026' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toEqual({ id: expect.any(Number), username: 'manager' });
  });

});

// ---------- Same tests as before, now logged in ----------
describe('POST /api/orders', () => {

  test('creates an order, returns 201, and starts as Pending', async () => {
    const res = await createOrder();
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ productName: 'Bearing 6204', quantity: 300, status: 'Pending' });
  });

  test('returns 400 with every field error, and saves nothing', async () => {
    const before = (await request(app).get('/api/orders').set(auth())).body.data.length;

    const res = await createOrder({ productName: '', quantity: -5, dueDate: '2020-01-01' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details)).toEqual(['productName', 'quantity', 'dueDate']);

    const after = (await request(app).get('/api/orders').set(auth())).body.data.length;
    expect(after).toBe(before);
  });

  test('returns 400 for broken JSON', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set({ ...auth(), 'Content-Type': 'application/json' })
      .send('{"productName":');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Request body is not valid JSON');
  });

});

describe('PATCH /api/orders/:id', () => {

  test('moves an order Pending → In Progress → Completed', async () => {
    const id = (await createOrder()).body.data.id;

    const started = await request(app).patch(`/api/orders/${id}`).set(auth()).send({ status: 'In Progress' });
    expect(started.status).toBe(200);
    expect(started.body.data.status).toBe('In Progress');

    const done = await request(app).patch(`/api/orders/${id}`).set(auth()).send({ status: 'Completed' });
    expect(done.status).toBe(200);
    expect(done.body.data.status).toBe('Completed');
  });

  test('returns 409 when skipping a step (Pending → Completed)', async () => {
    const id = (await createOrder()).body.data.id;
    const res = await request(app).patch(`/api/orders/${id}`).set(auth()).send({ status: 'Completed' });
    expect(res.status).toBe(409);
  });

  test('returns 404 for an order that does not exist', async () => {
    const res = await request(app).patch('/api/orders/99999').set(auth()).send({ status: 'In Progress' });
    expect(res.status).toBe(404);
  });

});