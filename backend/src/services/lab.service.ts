import { z } from 'zod';
import { getDb } from '../db/connection';
import {
  cloneDefaultSandbox,
  evaluateChallengeSubmission,
} from '../data/labDefaults';
import { AppError } from '../middleware/error.middleware';
import type {
  ActivityLogDTO,
  LabLessonProgressDTO,
  LessonType,
  SandboxDataset,
} from '../types/contracts';

const TOTAL_CHAPTERS = 5;
const TOTAL_GUIDED_LABS = 6;
const TOTAL_CHALLENGES = 5;

export const saveProgressSchema = z.object({
  lessonType: z.enum(['CHAPTER', 'GUIDED_LAB']),
  lessonId: z
    .string()
    .trim()
    .regex(/^(ch-[1-5]|lab-[1-6])$/, 'Mã bài học không hợp lệ.'),
  completed: z.boolean(),
  quizScore: z.coerce.number().int().min(0).max(100),
});

export const submitChallengeSchema = z.object({
  challengeId: z.enum(['chal-1', 'chal-2', 'chal-3', 'chal-4', 'chal-5']),
  submittedInput: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập hoặc chọn câu trả lời.')
    .max(2000, 'Nội dung vượt quá giới hạn cho phép.'),
});

const sandboxDatasetSchema = z.object({
  mock_accounts: z.array(
    z.object({
      id: z.number().int().positive(),
      accountCode: z.string(),
      holderName: z.string(),
      username: z.string(),
      role: z.enum(['CUSTOMER', 'VIP', 'ANALYST_DEMO']),
      balance: z.number().int(),
      status: z.enum(['ACTIVE', 'LOCKED']),
      pinHint: z.string(),
    })
  ),
  mock_transactions: z.array(
    z.object({
      id: z.number().int().positive(),
      accountCode: z.string(),
      txCode: z.string(),
      txType: z.enum(['CREDIT', 'DEBIT']),
      amount: z.number().int(),
      merchantOrPeer: z.string(),
      note: z.string(),
      txDate: z.string(),
    })
  ),
  mock_audit_records: z.array(
    z.object({
      id: z.number().int().positive(),
      eventCode: z.string(),
      actor: z.string(),
      severity: z.enum(['INFO', 'WARN', 'HIGH']),
      summary: z.string(),
      createdAt: z.string(),
    })
  ),
});

export const updateSandboxSchema = z.object({
  sandbox: sandboxDatasetSchema,
  simulationEvent: z.object({
    scenario: z.string().trim().min(1).max(80),
    mode: z.enum(['VULNERABLE', 'SECURE']),
    rawInput: z.string().max(1000),
    riskLevel: z.string().trim().min(1).max(30),
    rowsAffected: z.number().int().min(0),
    summary: z.string().trim().min(1).max(500),
  }),
});

export const createLabLogSchema = z.object({
  action: z.string().trim().min(2).max(80),
  details: z.record(z.unknown()).optional().default({}),
});

export const resetLabSchema = z.object({
  includeProgress: z.boolean().optional().default(false),
});

export const labLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(15),
});

function parseDetails(raw: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return { raw };
  } catch {
    return { raw };
  }
}

export function getOrInitSandbox(userId: number): {
  sandbox: SandboxDataset;
  updatedAt: string;
} {
  const db = getDb();
  const row = db
    .prepare<[number], { sandbox_json: string; updated_at: string }>(
      'SELECT sandbox_json, updated_at FROM lab_sandbox_state WHERE user_id = ?'
    )
    .get(userId);

  if (!row) {
    const initial = cloneDefaultSandbox();
    const initialJson = JSON.stringify(initial);
    db.prepare(
      `INSERT INTO lab_sandbox_state (user_id, sandbox_json) VALUES (?, ?)`
    ).run(userId, initialJson);
    const created = db
      .prepare<[number], { updated_at: string }>(
        'SELECT updated_at FROM lab_sandbox_state WHERE user_id = ?'
      )
      .get(userId);
    return {
      sandbox: initial,
      updatedAt: created?.updated_at ?? new Date().toISOString(),
    };
  }

  return {
    sandbox: JSON.parse(row.sandbox_json) as SandboxDataset,
    updatedAt: row.updated_at,
  };
}

export function getLabProgress(userId: number) {
  const db = getDb();
  const lessonRows = db
    .prepare<
      [number],
      {
        lesson_type: LessonType;
        lesson_id: string;
        completed: number;
        quiz_score: number;
        updated_at: string;
      }
    >(
      `SELECT lesson_type, lesson_id, completed, quiz_score, updated_at
       FROM lab_lesson_progress
       WHERE user_id = ?
       ORDER BY lesson_type ASC, lesson_id ASC`
    )
    .all(userId);

  const lessons: LabLessonProgressDTO[] = lessonRows.map((row) => ({
    lessonType: row.lesson_type,
    lessonId: row.lesson_id,
    completed: row.completed === 1,
    quizScore: row.quiz_score,
    updatedAt: row.updated_at,
  }));

  const challengeRows = db
    .prepare<
      [number],
      {
        challenge_id: string;
        passed: number;
        best_points: number;
        attempts: number;
        last_attempt_at: string;
      }
    >(
      `SELECT
         challenge_id,
         MAX(passed) AS passed,
         MAX(points_earned) AS best_points,
         COUNT(*) AS attempts,
         MAX(created_at) AS last_attempt_at
       FROM lab_challenge_attempts
       WHERE user_id = ?
       GROUP BY challenge_id
       ORDER BY challenge_id ASC`
    )
    .all(userId);

  const challenges = challengeRows.map((row) => ({
    challengeId: row.challenge_id,
    passed: row.passed === 1,
    bestPoints: row.best_points,
    attempts: row.attempts,
    lastAttemptAt: row.last_attempt_at,
  }));

  return { lessons, challenges };
}

export function getLabOverview(userId: number) {
  const db = getDb();
  const { lessons, challenges } = getLabProgress(userId);

  const sessionStats = db
    .prepare<[number], { totalSessions: number; lastActivityAt: string | null }>(
      `SELECT COUNT(*) AS totalSessions, MAX(created_at) AS lastActivityAt
       FROM activity_logs
       WHERE user_id = ? AND category = 'LAB'`
    )
    .get(userId);

  const completedChapters = lessons.filter(
    (l) => l.lessonType === 'CHAPTER' && l.completed
  ).length;
  const completedGuidedLabs = lessons.filter(
    (l) => l.lessonType === 'GUIDED_LAB' && l.completed
  ).length;
  const passedChallenges = challenges.filter((c) => c.passed).length;

  const challengeScore = challenges.reduce((acc, c) => acc + c.bestPoints, 0);
  const quizBonus = lessons.reduce(
    (acc, l) => acc + (l.quizScore >= 60 ? 10 : 0),
    0
  );
  const securityScore = challengeScore + quizBonus;

  const totalMilestones = TOTAL_CHAPTERS + TOTAL_GUIDED_LABS + TOTAL_CHALLENGES;
  const achievedMilestones =
    completedChapters + completedGuidedLabs + passedChallenges;
  const currentLearningProgress = Math.round(
    (achievedMilestones / totalMilestones) * 100
  );

  const recentLogRows = db
    .prepare<
      [number],
      {
        id: number;
        category: 'BANKING' | 'LAB';
        action: string;
        details: string;
        created_at: string;
      }
    >(
      `SELECT id, category, action, details, created_at
       FROM activity_logs
       WHERE user_id = ? AND category = 'LAB'
       ORDER BY created_at DESC, id DESC
       LIMIT 10`
    )
    .all(userId);

  const recentLogs: ActivityLogDTO[] = recentLogRows.map((row) => ({
    id: row.id,
    category: row.category,
    action: row.action,
    details: parseDetails(row.details),
    createdAt: row.created_at,
  }));

  return {
    stats: {
      totalLabSessions: sessionStats?.totalSessions ?? 0,
      completedChapters,
      totalChapters: TOTAL_CHAPTERS,
      completedGuidedLabs,
      totalGuidedLabs: TOTAL_GUIDED_LABS,
      passedChallenges,
      totalChallenges: TOTAL_CHALLENGES,
      securityScore,
      challengeScore,
      quizBonus,
      lastActivityAt: sessionStats?.lastActivityAt ?? null,
      currentLearningProgress,
    },
    lessonProgress: lessons,
    challengeSummary: challenges,
    recentLogs,
  };
}

export function saveLessonProgress(
  userId: number,
  input: z.infer<typeof saveProgressSchema>
) {
  const db = getDb();

  db.prepare(
    `INSERT INTO lab_lesson_progress (user_id, lesson_type, lesson_id, completed, quiz_score, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, lesson_type, lesson_id)
     DO UPDATE SET
       completed = MAX(completed, excluded.completed),
       quiz_score = MAX(quiz_score, excluded.quiz_score),
       updated_at = datetime('now')`
  ).run(
    userId,
    input.lessonType,
    input.lessonId,
    input.completed ? 1 : 0,
    input.quizScore
  );

  db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details)
     VALUES (?, 'LAB', 'LESSON_PROGRESS_SAVED', ?)`
  ).run(
    userId,
    JSON.stringify({
      lessonType: input.lessonType,
      lessonId: input.lessonId,
      completed: input.completed,
      quizScore: input.quizScore,
    })
  );

  return getLabOverview(userId);
}

export function submitChallenge(
  userId: number,
  input: z.infer<typeof submitChallengeSchema>
) {
  const db = getDb();
  const evaluation = evaluateChallengeSubmission(
    input.challengeId,
    input.submittedInput
  );

  if (!evaluation) {
    throw new AppError(404, 'NOT_FOUND', 'Thử thách không tồn tại.');
  }

  db.prepare(
    `INSERT INTO lab_challenge_attempts (user_id, challenge_id, submitted_input, passed, points_earned)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    userId,
    input.challengeId,
    input.submittedInput,
    evaluation.passed ? 1 : 0,
    evaluation.pointsEarned
  );

  db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details)
     VALUES (?, 'LAB', 'CHALLENGE_ATTEMPTED', ?)`
  ).run(
    userId,
    JSON.stringify({
      challengeId: input.challengeId,
      passed: evaluation.passed,
      pointsEarned: evaluation.pointsEarned,
    })
  );

  const overview = getLabOverview(userId);
  return {
    ...evaluation,
    securityScore: overview.stats.securityScore,
    challengeSummary: overview.challengeSummary,
  };
}

export function updateSandboxWithSimulation(
  userId: number,
  input: z.infer<typeof updateSandboxSchema>
) {
  const db = getDb();

  db.prepare(
    `INSERT INTO lab_sandbox_state (user_id, sandbox_json, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(user_id)
     DO UPDATE SET sandbox_json = excluded.sandbox_json, updated_at = datetime('now')`
  ).run(userId, JSON.stringify(input.sandbox));

  db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details)
     VALUES (?, 'LAB', 'SIMULATION_EXECUTED', ?)`
  ).run(userId, JSON.stringify(input.simulationEvent));

  return getOrInitSandbox(userId);
}

export function appendLabLog(
  userId: number,
  input: z.infer<typeof createLabLogSchema>
) {
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO activity_logs (user_id, category, action, details)
       VALUES (?, 'LAB', ?, ?)`
    )
    .run(userId, input.action, JSON.stringify(input.details));

  return { id: Number(info.lastInsertRowid) };
}

export function listLabLogs(
  userId: number,
  query: z.infer<typeof labLogsQuerySchema>
) {
  const db = getDb();
  const countRow = db
    .prepare<[number], { total: number }>(
      `SELECT COUNT(*) AS total FROM activity_logs WHERE user_id = ? AND category = 'LAB'`
    )
    .get(userId);

  const total = countRow?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const safePage = Math.min(query.page, totalPages);
  const offset = (safePage - 1) * query.limit;

  const rows = db
    .prepare<
      [number, number, number],
      {
        id: number;
        category: 'BANKING' | 'LAB';
        action: string;
        details: string;
        created_at: string;
      }
    >(
      `SELECT id, category, action, details, created_at
       FROM activity_logs
       WHERE user_id = ? AND category = 'LAB'
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`
    )
    .all(userId, query.limit, offset);

  return {
    items: rows.map((row) => ({
      id: row.id,
      category: row.category,
      action: row.action,
      details: parseDetails(row.details),
      createdAt: row.created_at,
    })),
    pagination: {
      page: safePage,
      limit: query.limit,
      total,
      totalPages,
    },
  };
}

export function resetLabSandbox(userId: number, includeProgress: boolean) {
  const db = getDb();
  const freshSandbox = cloneDefaultSandbox();
  const freshJson = JSON.stringify(freshSandbox);

  db.transaction(() => {
    db.prepare(
      `INSERT INTO lab_sandbox_state (user_id, sandbox_json, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(user_id)
       DO UPDATE SET sandbox_json = excluded.sandbox_json, updated_at = datetime('now')`
    ).run(userId, freshJson);

    if (includeProgress) {
      db.prepare('DELETE FROM lab_lesson_progress WHERE user_id = ?').run(
        userId
      );
      db.prepare('DELETE FROM lab_challenge_attempts WHERE user_id = ?').run(
        userId
      );
    }

    db.prepare(
      `INSERT INTO activity_logs (user_id, category, action, details)
       VALUES (?, 'LAB', 'SANDBOX_RESET', ?)`
    ).run(userId, JSON.stringify({ includeProgress }));
  })();

  return {
    sandbox: freshSandbox,
    message: includeProgress
      ? 'Đã khôi phục dữ liệu Sandbox và tiến độ Lab về mặc định.'
      : 'Đã khôi phục dữ liệu Sandbox Lab về trạng thái mặc định (tài khoản ngân hàng vẫn được giữ nguyên).',
  };
}
