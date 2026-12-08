import { Router } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import {
  addToCart,
  cancelUserOrder,
  clearCart,
  confirmCheckoutOrder,
  getCart,
  getOrderById,
  listUserOrders,
  prepareCheckout,
  updateCartItemQuantity,
  updateOrderStatusByRestaurant,
} from '../services/orderService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';
import {
  cartAddSchema,
  cartUpdateItemSchema,
  checkoutConfirmSchema,
  checkoutPrepareSchema,
} from '../validators/schemas';

const router = Router();
router.use(authenticate);

// Cart endpoints
router.get(
  '/cart',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await getCart(String(req.user!._id));
    res.json({ success: true, data });
  })
);

router.post(
  '/cart/items',
  validateBody(cartAddSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await addToCart(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data });
  })
);

router.patch(
  '/cart/items/:index',
  validateBody(cartUpdateItemSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await updateCartItemQuantity(
      String(req.user!._id),
      Number(req.params.index),
      req.body.quantity
    );
    res.json({ success: true, data });
  })
);

router.delete(
  '/cart',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await clearCart(String(req.user!._id));
    res.json({ success: true, data });
  })
);

// Checkout & Order endpoints
router.post(
  '/checkout/prepare',
  validateBody(checkoutPrepareSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await prepareCheckout(String(req.user!._id), req.body);
    res.json({ success: true, data });
  })
);

router.post(
  '/checkout/confirm',
  validateBody(checkoutConfirmSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await confirmCheckoutOrder(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data });
  })
);

router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await listUserOrders(String(req.user!._id));
    res.json({ success: true, data });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await getOrderById(paramStr(req.params.id), String(req.user!._id), req.user!.role);
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/cancel',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await cancelUserOrder(
      paramStr(req.params.id),
      String(req.user!._id),
      req.body.reason ? String(req.body.reason) : undefined
    );
    res.json({ success: true, data });
  })
);

router.patch(
  '/:id/status',
  requireRole('restaurant_owner', 'admin'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await updateOrderStatusByRestaurant(
      paramStr(req.params.id),
      String(req.user!._id),
      req.user!.role,
      req.body.status,
      req.body.note
    );
    res.json({ success: true, data });
  })
);

export default router;
