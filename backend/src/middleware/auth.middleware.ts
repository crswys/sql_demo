import type { NextFunction, Request, Response } from 'express';
import { getDb } from '../db/connection';
import { AppError } from './error.middleware';

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const userId = req.session?.userId;
  if (!userId) {
    next(
      new AppError(
        401,
        'UNAUTHORIZED',
        'Vui lòng đăng nhập để truy cập chức năng này.'
      )
    );
    return;
  }

  const db = getDb();
  const user = db
    .prepare<[number], { id: number }>('SELECT id FROM users WHERE id = ?')
    .get(userId);

  if (!user) {
    req.session.destroy(() => {
      next(
        new AppError(
          401,
          'UNAUTHORIZED',
          'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.'
        )
      );
    });
    return;
  }

  next();
}
