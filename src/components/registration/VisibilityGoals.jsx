import ChoiceGroup from '../ui/ChoiceGroup';
import Textarea from '../ui/Textarea';
import { topics } from '../../constants/formOptions';
export default function VisibilityGoals({ values, update, toggleArray, errors }) {
  return <div className="form-step"><div className="step-heading"><span>SECTION C</span><h3>Your Visibility Goals</h3></div>
    <Textarea label="What is your biggest challenge with social media and online visibility?" name="challenge" required rows="4" value={values.challenge} onChange={(e)=>update('challenge',e.target.value)} error={errors.challenge}/>
    <ChoiceGroup label="Which topics are you most interested in? *" name="topics" type="checkbox" options={topics} value={values.topics} onChange={(v)=>toggleArray('topics',v)} error={errors.topics}/>
    <Textarea label="What would you like to achieve after attending?" name="achievement" required rows="4" value={values.achievement} onChange={(e)=>update('achievement',e.target.value)} error={errors.achievement}/>
  </div>;
}
