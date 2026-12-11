import type { Task } from '../types';

// This is local profile partitioning, not an authentication or privacy boundary.
export const STUDY_TASK_ID = 'study-demo:photosynthesis:v1';
const keyPrefix = 'muse.study-tasks.v1:';
type User = { id: string; provider: string } | null | undefined;
type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'key' | 'length'>;
const MAX_PROFILE_BUCKETS = 50;
const MAX_RECORD_CHARS = 16_384;

export const isStudyTask = (task: Task) => task.id === STUDY_TASK_ID;
export const studyOwnerKey = (user: User) => {
  if (user && (typeof user.id !== 'string' || !user.id || typeof user.provider !== 'string' || !user.provider)) throw new Error('無法識別本機設定檔');
  return keyPrefix + encodeURIComponent(user ? `${user.provider}:${user.id}` : 'local-device');
};

export function readStudyTasks(storage: StorageLike, user: User): Task[] {
  const raw = storage.getItem(studyOwnerKey(user));
  if (raw === null) return [];
  const record = JSON.parse(raw);
  if (!record || record.version !== 1 || !Array.isArray(record.tasks) ||
      record.tasks.some((task: Task) => !task || !isStudyTask(task) || typeof task.title !== 'string' ||
        typeof task.dueDate !== 'string' || !['todo', 'in_progress', 'done'].includes(task.status))) {
    throw new Error('講義任務資料格式異常；原資料已保留。');
  }
  return record.tasks;
}

export function writeStudyTasks(storage: StorageLike, user: User, tasks: Task[]): void {
  // Refuse to overwrite a corrupt or newer record, including during retry.
  const key = studyOwnerKey(user);
  readStudyTasks(storage, user);
  const value = JSON.stringify({ version: 1, tasks: tasks.filter(isStudyTask) });
  if (value.length > MAX_RECORD_CHARS) throw new Error('講義任務資料過長');
  if (storage.getItem(key) === null) {
    let count = 0;
    for (let i = 0; i < storage.length; i++) if (storage.key(i)?.startsWith(keyPrefix)) count++;
    if (count >= MAX_PROFILE_BUCKETS) throw new Error('本機設定檔數量已達上限');
  }
  storage.setItem(key, value);
}

export function replaceStudyTasks(tasks: Task[], owned: Task[]): Task[] {
  return [...tasks.filter(task => !isStudyTask(task)), ...owned];
}
