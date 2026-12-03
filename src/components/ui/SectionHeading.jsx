export default function SectionHeading({ eyebrow, title, text, light = false }) {
  return (
    <div className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className={light ? 'light' : ''}>{title}</h2>
      {text && <p className="section-intro">{text}</p>}
    </div>
  );
}
