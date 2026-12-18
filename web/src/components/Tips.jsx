export default function Tips({ tips, status }) {
  return (
    <section className="tips">
      <div className="wrap">
        <h2>Pistes pour économiser</h2>
        <div className="tipgrid">
          {tips.map(([title, text]) => (
            <div className="tip" key={title}><strong>{title}</strong><span>{text}</span></div>
          ))}
        </div>
        <footer>{status}</footer>
      </div>
    </section>
  )
}
