import assert from 'node:assert/strict';
import { STUDY_TASK_ID, studyOwnerKey } from '../src/utils/studyTasks';

class MemoryStorage {
  data = new Map<string, string>();
  fail = false;
  failAfterWrite = false;
  get length() { return this.data.size; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) {
    if (this.fail) throw new Error('quota exceeded');
    this.data.set(key, value);
    if (this.failAfterWrite) throw new Error('interrupted after commit');
  }
}

async function run() {
  const storage = new MemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: storage });
  Object.defineProperty(globalThis, 'window', { value: { innerWidth: 1024, dispatchEvent: () => true } });
  const { useAppStore } = await import('../src/store');
  const userA = { id: 'fixture-a', provider: 'local', name: 'A', avatar: '', email: '' };
  const userB = { id: 'fixture-b', provider: 'local', name: 'B', avatar: '', email: '' };
  const task = { id: STUDY_TASK_ID, title: 'fixture task', desc: '', dueDate: '2026-12-11', projectId: null, priority: 'medium', status: 'todo', reminder: false };
  const dispatch = (action: any) => useAppStore.getState().dispatch(action);
  const studyCount = () => useAppStore.getState().tasks.filter(t => t.id === STUDY_TASK_ID).length;
  dispatch({ type: 'LOGIN_SUCCESS', user: userA });
  assert.equal(dispatch({ type: 'ADD_TASK', task }), true);
  assert.equal(dispatch({ type: 'ADD_TASK', task }), false);
  assert.equal(studyCount(), 1);
  dispatch({ type: 'LOGIN_SUCCESS', user: userB });
  assert.equal(studyCount(), 0);
  dispatch({ type: 'LOGIN_SUCCESS', user: userA });
  assert.equal(studyCount(), 1);
  assert.equal(dispatch({ type: 'UPDATE_TASK', task: { id: STUDY_TASK_ID, title: 'updated' } }), true);
  const previousValue = storage.getItem(studyOwnerKey(userA))!;
  storage.data.set(studyOwnerKey(userA), previousValue.replace('updated', 'external edit'));
  assert.equal(dispatch({ type: 'UPDATE_TASK', task: { id: STUDY_TASK_ID, title: 'stale edit' } }), false);
  assert.match(storage.getItem(studyOwnerKey(userA))!, /external edit/);
  storage.data.set(studyOwnerKey(userA), previousValue);
  dispatch({ type: 'LOAD_STATE_SUCCESS', data: { tasks: [] } });
  assert.equal(useAppStore.getState().tasks.find(t => t.id === STUDY_TASK_ID)?.title, 'updated');
  storage.fail = true;
  assert.equal(dispatch({ type: 'DELETE_TASK', id: STUDY_TASK_ID }), false);
  assert.equal(studyCount(), 1);
  assert.match(useAppStore.getState().studyTaskStorageError || '', /無法確認/);
  storage.fail = false;
  storage.failAfterWrite = true;
  assert.equal(dispatch({ type: 'UPDATE_TASK', task: { id: STUDY_TASK_ID, title: 'committed' } }), true);
  assert.equal(useAppStore.getState().tasks.find(t => t.id === STUDY_TASK_ID)?.title, 'committed');
  storage.failAfterWrite = false;
  assert.equal(dispatch({ type: 'DELETE_TASK', id: STUDY_TASK_ID }), true);
  dispatch({ type: 'LOAD_STATE_SUCCESS', data: { tasks: [] } });
  assert.equal(studyCount(), 0);
  storage.data.set(studyOwnerKey(userA), '{corrupt');
  assert.equal(dispatch({ type: 'ADD_TASK', task }), false);
  assert.equal(storage.getItem(studyOwnerKey(userA)), '{corrupt');
  assert.equal(studyCount(), 0);
  for (let i = 0; i < 50; i++) storage.data.set(`muse.study-tasks.v1:fixture-${i}`, '{"version":1,"tasks":[]}');
  const userC = { id: 'fixture-c', provider: 'local', name: 'C', avatar: '', email: '' };
  dispatch({ type: 'LOGIN_SUCCESS', user: userC });
  assert.equal(dispatch({ type: 'ADD_TASK', task }), false);
  assert.equal(storage.getItem(studyOwnerKey(userC)), null);
  assert.equal(storage.getItem(studyOwnerKey(userA)), '{corrupt');
  console.log('STUDY_TASKS_VERIFY=PASS');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
