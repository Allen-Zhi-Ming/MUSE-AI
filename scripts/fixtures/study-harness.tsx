// Isolated, synthetic component fixture. This is not an application entry or login path.
import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { StudyDemo } from '../../src/components/StudyDemo';
import { useAppStore } from '../../src/store';
import { STUDY_TASK_ID } from '../../src/utils/studyTasks';

function Fixture() {
  const state = useAppStore();
  useEffect(() => {
    state.dispatch({ type: 'LOGIN_SUCCESS', user: { id: 'synthetic-study-fixture', provider: 'local', name: 'Fixture', email: '', avatar: '' } });
  }, [state.dispatch]);
  return <main style={{ maxWidth: 960, margin: 'auto', padding: 12 }}>
    <p>隔離測試資料（非會員）</p>
    <StudyDemo dispatch={state.dispatch} state={state} />
    <p data-testid="fixture-task-count">測試任務數：{state.tasks.filter(task => task.id === STUDY_TASK_ID).length}</p>
  </main>;
}
const root = createRoot(document.getElementById('root')!);
root.render(<Fixture />);
import.meta.hot?.dispose(() => root.unmount());
