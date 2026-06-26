
import { Link } from "react-router-dom";

type Props = {
  submitLabel: string;
  cancelTo: string;
};

export function FormActions({ submitLabel, cancelTo }: Props) {
  return (
    <div className="actions">
      <button type="submit">{submitLabel}</button>
      <Link to={cancelTo}>Cancel</Link>
    </div>
  );
}
