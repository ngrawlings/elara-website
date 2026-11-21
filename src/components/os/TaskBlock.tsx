import type { Task } from "@/content/elara-os/types";

export function TaskBlock({ task, index }: { task: Task; index?: number }) {
  return (
    <section className="task-block">
      <h3>
        {index !== undefined ? <span className="task-index">{String(index + 1).padStart(2, "0")}</span> : null}
        {task.title}
      </h3>
      <ol className="steps">
        {task.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {task.note ? <p className="task-note">{task.note}</p> : null}
    </section>
  );
}
