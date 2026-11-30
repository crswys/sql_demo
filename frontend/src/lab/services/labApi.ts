import { apiRequest } from '../../services/api';
import type { LabLessonProgressDTO, SandboxDataset } from '../types';

export interface LabStats {
  totalLabSessions: number;
  completedChapters: number;
  totalChapters: number;
  completedGuidedLabs: number;
  totalGuidedLabs: number;
  passedChallenges: number;
  totalChallenges: number;
  securityScore: number;
  challengeScore: number;
  quizBonus: number;
  lastActivityAt: string | null;
  currentLearningProgress: number;
}

export interface ChallengeSummaryItem {
  challengeId: string;
  passed: boolean;
  bestPoints: number;
  attempts: number;
  lastAttemptAt: string;
}

export interface LabLogItem {
  id: number;
  category: 'BANKING' | 'LAB';
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface LabOverviewData {
  stats: LabStats;
  lessonProgress: LabLessonProgressDTO[];
  challengeSummary: ChallengeSummaryItem[];
  recentLogs: LabLogItem[];
}

export const labApi = {
  overview() {
    return apiRequest<LabOverviewData>('/lab/overview');
  },

  saveProgress(payload: {
    lessonType: 'CHAPTER' | 'GUIDED_LAB';
    lessonId: string;
    completed: boolean;
    quizScore: number;
  }) {
    return apiRequest<LabOverviewData>('/lab/progress', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  submitChallenge(payload: { challengeId: string; submittedInput: string }) {
    return apiRequest<{
      passed: boolean;
      pointsEarned: number;
      maxPoints: number;
      feedback: string;
      securityScore: number;
      challengeSummary: ChallengeSummaryItem[];
    }>('/lab/challenges/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getSandbox() {
    return apiRequest<{ sandbox: SandboxDataset; updatedAt: string }>(
      '/lab/sandbox'
    );
  },

  updateSandbox(payload: {
    sandbox: SandboxDataset;
    simulationEvent: {
      scenario: string;
      mode: 'VULNERABLE' | 'SECURE';
      rawInput: string;
      riskLevel: string;
      rowsAffected: number;
      summary: string;
    };
  }) {
    return apiRequest<{ sandbox: SandboxDataset; updatedAt: string }>(
      '/lab/sandbox',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
  },

  getLogs(page = 1, limit = 15) {
    return apiRequest<{
      items: LabLogItem[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>(`/lab/logs?page=${page}&limit=${limit}`);
  },

  addLog(action: string, details: Record<string, unknown> = {}) {
    return apiRequest<{ id: number }>('/lab/logs', {
      method: 'POST',
      body: JSON.stringify({ action, details }),
    });
  },

  reset(includeProgress = false) {
    return apiRequest<{ sandbox: SandboxDataset; message: string }>(
      '/lab/reset',
      {
        method: 'POST',
        body: JSON.stringify({ includeProgress }),
      }
    );
  },
};
