import { Router, type NextFunction, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
  changePassword,
  changePasswordSchema,
  executeTransfer,
  getAccountDetails,
  getDashboardData,
  listTransactions,
  listTransferRecipients,
  lookupInternalAccounts,
  lookupPublicReceipt,
  lookupQuerySchema,
  transactionsQuerySchema,
  transferSchema,
  updateProfile,
  updateProfileSchema,
} from '../services/banking.service';

export const bankingRouter = Router();

// Public receipt lookup endpoint on Home page (works without logging in)
const handlePublicReceipt = (req: Request, res: Response, next: NextFunction) => {
  try {
    const ref =
      typeof req.body?.ref === 'string'
        ? req.body.ref
        : typeof req.query?.ref === 'string'
          ? req.query.ref
          : '';
    const data = lookupPublicReceipt(ref);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

bankingRouter.get('/public-receipt', handlePublicReceipt);
bankingRouter.post('/public-receipt', handlePublicReceipt);

bankingRouter.use(requireAuth);

bankingRouter.get(
  '/dashboard',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = getDashboardData(req.session.userId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

bankingRouter.get(
  '/account',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = getAccountDetails(req.session.userId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

const handleLookup = (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawQ =
      typeof req.body?.q === 'string'
        ? req.body.q
        : req.query?.q;
    const parsed = lookupQuerySchema.parse({ q: rawQ });
    const data = lookupInternalAccounts(parsed.q);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

bankingRouter.get('/lookup', handleLookup);
bankingRouter.post('/lookup', handleLookup);

const handleTransactions = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const raw =
      req.method === 'POST' && req.body && typeof req.body === 'object'
        ? req.body
        : req.query;
    const parsed = transactionsQuerySchema.parse(raw);
    const data = listTransactions(req.session.userId!, parsed);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

bankingRouter.get('/transactions', handleTransactions);
bankingRouter.post('/transactions', handleTransactions);

bankingRouter.get(
  '/recipients',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const recipients = listTransferRecipients(req.session.userId!);
      res.json({ success: true, data: { recipients } });
    } catch (err) {
      next(err);
    }
  }
);

bankingRouter.post(
  '/transfer',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = transferSchema.parse(req.body);
      const data = executeTransfer(req.session.userId!, parsed);
      res.status(201).json({
        success: true,
        message: 'Chuyển khoản demo thành công.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }
);

bankingRouter.patch(
  '/profile',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateProfileSchema.parse(req.body);
      const data = updateProfile(req.session.userId!, parsed);
      res.json({
        success: true,
        message: 'Cập nhật thông tin cá nhân thành công.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }
);

bankingRouter.patch(
  '/password',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = changePasswordSchema.parse(req.body);
      changePassword(req.session.userId!, parsed);
      res.json({
        success: true,
        message: 'Đổi mật khẩu thành công.',
      });
    } catch (err) {
      next(err);
    }
  }
);
