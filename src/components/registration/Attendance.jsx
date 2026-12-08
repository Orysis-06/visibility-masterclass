import ChoiceGroup from "../ui/ChoiceGroup";
import {
  attendanceOptions,
  referralOptions,
  futureTrainingOptions,
} from "../../constants/formOptions";
export default function Attendance({ values, update, errors }) {
  return (
    <div className="form-step">
      <div className="step-heading">
        <span>SECTION D</span>
        <h3>Attendance & Engagement</h3>
      </div>
      <ChoiceGroup
        label="Will you be available to attend both sessions? *"
        name="attendance"
        options={attendanceOptions}
        value={values.attendance}
        onChange={(v) => update("attendance", v)}
        error={errors.attendance}
      />
      <ChoiceGroup
        label="How did you hear about The Visibility Masterclass? *"
        name="referral"
        options={referralOptions}
        value={values.referral}
        onChange={(v) => update("referral", v)}
        error={errors.referral}
      />
      <ChoiceGroup
        label="Would you be interested in future branding and digital marketing training? *"
        name="futureTraining"
        options={futureTrainingOptions}
        value={values.futureTraining}
        onChange={(v) => update("futureTraining", v)}
        error={errors.futureTraining}
      />
    </div>
  );
}
