export const progressOf = (tasks: { completed: boolean }[]) => {
  const done = tasks.filter((t) => t.completed).length;
  return { done, total: tasks.length, percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
};
