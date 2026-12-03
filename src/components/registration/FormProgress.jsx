const steps = ['Personal', 'About You', 'Your Goals', 'Attendance'];
export default function FormProgress({ current }) {
  return <div className="form-progress" aria-label="Registration progress">{steps.map((step,index) => <div className={`${index < current ? 'done' : ''} ${index === current ? 'active' : ''}`} key={step}><span>{index + 1}</span><b>{step}</b></div>)}</div>;
}
