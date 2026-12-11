import { create } from 'zustand';
import { reducer, INIT } from './state';
import { AppState } from './types';
import { isStudyTask, readStudyTasks, replaceStudyTasks, writeStudyTasks } from './utils/studyTasks';

interface AppStore extends AppState {
  dispatch: (action: any) => boolean;
  studyTaskStorageError?: string | null;
}

export const useAppStore = create<AppStore>((set, get) => ({
  ...INIT,
  studyTaskStorageError: null,
  dispatch: (action: any) => {
    const previous = get();
    if (action.type === 'ADD_TASK' && action.task?.id && previous.tasks.some(task => task.id === action.task.id)) return false;
    let next = reducer(previous, action);
    try {
      if (action.type === 'LOGIN_SUCCESS' || action.type === 'LOGOUT' || action.type === 'LOAD_STATE_SUCCESS') {
        next = { ...next, tasks: replaceStudyTasks(next.tasks, readStudyTasks(localStorage, next.user)) };
      } else if (JSON.stringify(previous.tasks.filter(isStudyTask)) !== JSON.stringify(next.tasks.filter(isStudyTask))) {
        const saved = readStudyTasks(localStorage, previous.user);
        if (JSON.stringify(saved) !== JSON.stringify(previous.tasks.filter(isStudyTask))) throw new Error('stale study task state');
        try {
          writeStudyTasks(localStorage, previous.user, next.tasks);
        } catch (error) {
          // A write may have committed before reporting an error. Read back
          // authoritative local data rather than repeating the mutation.
          const persisted = readStudyTasks(localStorage, previous.user);
          if (JSON.stringify(persisted) !== JSON.stringify(next.tasks.filter(isStudyTask))) throw error;
        }
      }
      set({ ...next, studyTaskStorageError: null });
      return true;
    } catch {
      // Do not commit a task mutation when durable storage failed. On account
      // changes, prevent the previous profile's study tasks from leaking.
      if (action.type === 'LOGIN_SUCCESS' || action.type === 'LOGOUT') {
        set({ ...next, tasks: replaceStudyTasks(next.tasks, []), studyTaskStorageError: '講義任務無法讀取；原資料已保留，請檢查瀏覽器儲存空間。' });
      } else if (action.type === 'LOAD_STATE_SUCCESS') {
        set({ ...next, tasks: replaceStudyTasks(next.tasks, previous.tasks.filter(isStudyTask)), studyTaskStorageError: '講義任務無法讀取；原資料已保留，請檢查瀏覽器儲存空間。' });
      } else {
        set({ studyTaskStorageError: '講義任務儲存結果無法確認；請檢查儲存空間並重新開啟。' });
      }
      return false;
    }
  },
}));
