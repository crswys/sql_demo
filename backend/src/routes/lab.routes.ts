import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware';
import {
  getLabStatus,
  resetBankingDemoData,
  setSecurityMode,
} from '../services/labMode.service';
import {
  appendLabLog,
  createLabLogSchema,
  getLabOverview,
  getLabProgress,
  getOrInitSandbox,
  labLogsQuerySchema,
  listLabLogs,
  resetLabSandbox,
  resetLabSchema,
  saveLessonProgress,
  saveProgressSchema,
  submitChallenge,
  submitChallengeSchema,
  updateSandboxSchema,
  updateSandboxWithSimulation,
} from '../services/lab.service';

export const labRouter = Router();

const modeBodySchema = z.object({
  mode: z.enum(['VULNERABLE', 'SECURE']),
});

// Public status / mode / reset-demo endpoints so Shift+CapsLock menu works even on /login or /
labRouter.get(
  '/status',
  (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({ success: true, data: getLabStatus() });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.post(
  '/mode',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const { mode } = modeBodySchema.parse(req.body);
      const updated = setSecurityMode(mode);
      res.json({
        success: true,
        message:
          updated === 'VULNERABLE'
            ? 'Đã chuyển sang chế độ Vulnerable (cho phép thử SQLi trực tiếp trên web).'
            : 'Đã chuyển sang chế độ Secure (Parameterized Queries chống SQLi).',
        data: { mode: updated },
      });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.post(
  '/reset-demo',
  (_req: Request, res: Response, next: NextFunction) => {
    try {
      resetBankingDemoData();
      res.json({
        success: true,
        message: 'Đã khôi phục toàn bộ dữ liệu demo về trạng thái ban đầu.',
        data: getLabStatus(),
      });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.use(requireAuth);

labRouter.get(
  '/overview',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = getLabOverview(req.session.userId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.get(
  '/progress',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = getLabProgress(req.session.userId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.post(
  '/progress',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = saveProgressSchema.parse(req.body);
      const data = saveLessonProgress(req.session.userId!, parsed);
      res.json({
        success: true,
        message: 'Đã lưu tiến độ học tập.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.post(
  '/challenges/submit',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = submitChallengeSchema.parse(req.body);
      const data = submitChallenge(req.session.userId!, parsed);
      res.json({
        success: true,
        data,
      });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.get(
  '/sandbox',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = getOrInitSandbox(req.session.userId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.put(
  '/sandbox',
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateSandboxSchema.parse(req.body);
      const data = updateSandboxWithSimulation(req.session.userId!, parsed);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

labRouter.get('/logs', (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = labLogsQuerySchema.parse(req.query);
    const data = listLabLogs(req.session.userId!, parsed);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

labRouter.post('/logs', (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createLabLogSchema.parse(req.body);
    const data = appendLabLog(req.session.userId!, parsed);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

labRouter.post('/reset', (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = resetLabSchema.parse(req.body ?? {});
    const data = resetLabSandbox(req.session.userId!, parsed.includeProgress);
    res.json({
      success: true,
      message: data.message,
      data,
    });
  } catch (err) {
    next(err);
  }
});
