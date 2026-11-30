import { Router, type NextFunction, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
  authenticateUser,
  getUserAndWalletById,
  loginSchema,
  registerSchema,
  registerUser,
} from '../services/auth.service';

export const authRouter = Router();

authRouter.post(
  '/register',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = registerSchema.parse(req.body);
      const result = registerUser(parsed);
      req.session.userId = result.user.id;
      req.session.save((saveErr) => {
        if (saveErr) {
          next(saveErr);
          return;
        }
        res.status(201).json({
          success: true,
          message: 'Đăng ký tài khoản thành công.',
          data: result,
        });
      });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post('/login', (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = authenticateUser(parsed);
    req.session.userId = result.user.id;
    req.session.save((saveErr) => {
      if (saveErr) {
        next(saveErr);
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Đăng nhập thành công.',
        data: result,
      });
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post(
  '/logout',
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.session) {
      res.clearCookie('novatrust.sid');
      res.json({ success: true, message: 'Đã đăng xuất.' });
      return;
    }

    req.session.destroy((err) => {
      if (err) {
        next(err);
        return;
      }
      res.clearCookie('novatrust.sid');
      res.json({ success: true, message: 'Đăng xuất thành công.' });
    });
  }
);

authRouter.get(
  '/me',
  requireAuth,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.session.userId!;
      const result = getUserAndWalletById(userId);
      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
);
