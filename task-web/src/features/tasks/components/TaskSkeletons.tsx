export function TaskSkeletons() {
  return (
    <div className="task-list" role="status">
      <span className="visually-hidden">Loading tasks</span>
      {[62, 44, 54].map((width) => (
        <div key={width} className="card task">
          <div className="task-main">
            <span className="skeleton skeleton-title" style={{ width: `${width}%` }} />
            <span className="skeleton skeleton-badge" />
          </div>
          <span className="skeleton skeleton-actions" />
        </div>
      ))}
    </div>
  )
}
