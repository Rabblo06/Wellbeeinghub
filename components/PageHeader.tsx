/** The title block at the top of every inner page. */
export function PageHeader({ title, intro, children }: { title: string; intro: string; children?: React.ReactNode }) {
  return (
    <div className="page-header">
      <div className="container page-header-grid">
        <h1>{title}</h1>
        <div>
          <p className="lead">{intro}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
