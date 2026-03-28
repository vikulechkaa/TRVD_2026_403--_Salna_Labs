import { z } from 'zod';

// Схема для перевірки даних задачі (ЛР №3)
export const CreateTaskSchema = z.object({
  title: z.string().min(3).max(100),
  projectId: z.string().uuid(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  status: z.enum(['todo', 'in_progress', 'done']).default('todo')
});