import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { connectDatabase, disconnectDatabase } from '../config/db';

const app = createApp();

describe('RAAS Full-Stack API Integration Tests', () => {
  let explorerToken = '';
  let adminToken = '';
  let ownerToken = '';
  let pickupOnlyMenuItemId = '';
  let deliveryMenuItemId = '';

  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/atlas/states returns all 36 Indian states and UTs', async () => {
    const res = await request(app).get('/api/atlas/states');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(36);
  });

  it('GET /api/atlas/cities and /api/atlas/dishes return curated seeded records', async () => {
    const [cityRes, dishRes] = await Promise.all([
      request(app).get('/api/atlas/cities/amritsar'),
      request(app).get('/api/atlas/dishes/lucknowi-galouti-kebab'),
    ]);
    expect(cityRes.status).toBe(200);
    expect(cityRes.body.data.city.name).toBe('Amritsar');
    expect(dishRes.status).toBe(200);
    expect(dishRes.body.data.dish.sources.length).toBeGreaterThan(0);
  });

  it('POST /api/auth/login authenticates seeded explorer, owner, and admin', async () => {
    const exp = await request(app).post('/api/auth/login').send({
      emailOrUsername: 'explorer@raas.in',
      password: 'RaasVoyager123!',
    });
    expect(exp.status).toBe(200);
    explorerToken = exp.body.data.token;

    const own = await request(app).post('/api/auth/login').send({
      emailOrUsername: 'owner@raas.in',
      password: 'RaasKitchen123!',
    });
    expect(own.status).toBe(200);
    ownerToken = own.body.data.token;

    const adm = await request(app).post('/api/auth/login').send({
      emailOrUsername: 'admin@raas.in',
      password: 'RaasAdmin123!',
    });
    expect(adm.status).toBe(200);
    adminToken = adm.body.data.token;
  });

  it('GET /api/restaurants supports geospatial $geoNear and marks sample data explicitly', async () => {
    const res = await request(app).get('/api/restaurants?lat=31.634&lng=74.872&radiusKm=50');
    expect(res.status).toBe(200);
    expect(res.body.data.restaurants.length).toBeGreaterThan(0);
    expect(res.body.data.restaurants[0].isSampleData).toBe(true);
    expect(typeof res.body.data.restaurants[0].distanceKm).toBe('number');
  });

  it('Enforces pickup-only validation & executes full cart -> sandbox checkout -> idempotency -> cancel flow', async () => {
    // Load pickup-only Madurai stall menu
    const madurai = await request(app).get('/api/restaurants/vaigai-night-mess-madurai');
    pickupOnlyMenuItemId = madurai.body.data.menuItems[0]._id;

    // Clear cart first
    await request(app)
      .delete('/api/orders/cart')
      .set('Authorization', `Bearer ${explorerToken}`);

    // Add pickup-only item
    const addPickup = await request(app)
      .post('/api/orders/cart/items')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({ menuItemId: pickupOnlyMenuItemId, quantity: 1 });
    expect(addPickup.status).toBe(201);

    // Attempt delivery on pickup-only restaurant -> MUST reject!
    const badPrepare = await request(app)
      .post('/api/orders/checkout/prepare')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({
        fulfillmentType: 'delivery',
        idempotencyKey: `idem_bad_${Date.now()}`,
        deliveryAddress: {
          recipientName: 'Test',
          phone: '9999999999',
          line1: '12 Street',
          city: 'Madurai',
          state: 'Tamil Nadu',
          pincode: '625001',
        },
      });
    expect(badPrepare.status).toBe(400);
    expect(badPrepare.body.error.code).toBe('DELIVERY_UNAVAILABLE');

    // Switch to Amritsar delivery-capable kitchen
    const amritsar = await request(app).get('/api/restaurants/katra-tandoor-heritage-amritsar');
    deliveryMenuItemId = amritsar.body.data.menuItems[0]._id;

    await request(app)
      .post('/api/orders/cart/items')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({ menuItemId: deliveryMenuItemId, quantity: 2, replaceCartIfDifferentRestaurant: true });

    const idemKey = `idem_ok_${Date.now()}`;
    const prepare = await request(app)
      .post('/api/orders/checkout/prepare')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({
        fulfillmentType: 'pickup',
        idempotencyKey: idemKey,
      });
    expect(prepare.status).toBe(200);
    expect(prepare.body.data.gateway).toBe('dev_sandbox');

    const confirm = await request(app)
      .post('/api/orders/checkout/confirm')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({
        gatewayOrderId: prepare.body.data.gatewayOrderId,
        gatewayPaymentId: `sandbox_pay_${Date.now()}`,
        fulfillmentType: 'pickup',
        idempotencyKey: idemKey,
      });
    expect(confirm.status).toBe(201);
    const orderId = confirm.body.data._id;

    // Duplicate idempotency key returns same order without duplicating
    const duplicate = await request(app)
      .post('/api/orders/checkout/confirm')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({
        gatewayOrderId: prepare.body.data.gatewayOrderId,
        gatewayPaymentId: `sandbox_pay_${Date.now()}`,
        fulfillmentType: 'pickup',
        idempotencyKey: idemKey,
      });
    expect(duplicate.status).toBe(201);
    expect(duplicate.body.data._id).toBe(orderId);

    // Owner updates order to preparing -> customer cancellation must now be blocked by policy
    const prepUpdate = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'confirmed' });
    expect(prepUpdate.status).toBe(200);

    const prepStage = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'preparing' });
    expect(prepStage.status).toBe(200);

    const lateCancel = await request(app)
      .post(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({ reason: 'Changed mind' });
    expect(lateCancel.status).toBe(400);
    expect(lateCancel.body.error.code).toBe('CANCELLATION_POLICY_BLOCK');
  });

  it('POST /api/swaad/chat executes grounded MongoDB tools and returns citations', async () => {
    const res = await request(app)
      .post('/api/swaad/chat')
      .set('Authorization', `Bearer ${explorerToken}`)
      .send({ message: 'Tell me the history of Galouti Kebab and build an Amritsar trail' });
    expect(res.status).toBe(200);
    expect(res.body.data.toolCalls.length).toBeGreaterThan(0);
    expect(res.body.data.citations.length).toBeGreaterThan(0);
  });

  it('Enforces RBAC on Admin endpoints and returns dashboard stats', async () => {
    const denied = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${explorerToken}`);
    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.data.statesCount).toBe(36);
  });
});
