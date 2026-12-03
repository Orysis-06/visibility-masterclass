import ChoiceGroup from '../ui/ChoiceGroup';
import Input from '../ui/Input';
import { participantCategories, socialAccounts, platforms } from '../../constants/formOptions';
export default function AboutParticipant({ values, update, toggleArray, errors }) {
  return <div className="form-step"><div className="step-heading"><span>SECTION B</span><h3>About You</h3></div>
    <ChoiceGroup label="Which category best describes you? *" name="category" options={participantCategories} value={values.category} onChange={(v)=>update('category',v)} error={errors.category}/>
    <Input label="Name of your business, organisation or personal brand" name="organisation" value={values.organisation} onChange={(e)=>update('organisation',e.target.value)}/>
    <ChoiceGroup label="Do you currently manage a social media account? *" name="socialAccount" options={socialAccounts} value={values.socialAccount} onChange={(v)=>update('socialAccount',v)} error={errors.socialAccount}/>
    <ChoiceGroup label="Which social media platforms do you actively use?" name="platforms" type="checkbox" options={platforms} value={values.platforms} onChange={(v)=>toggleArray('platforms',v)}/>
  </div>;
}
