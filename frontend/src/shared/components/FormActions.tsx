import { Link } from "react-router-dom";

interface FormActionProps {
    submitText: string;
    cancelTo: string;
}

export function FormActions({
    submitText,
    cancelTo
}: FormActionProps) {
    return (
        <div className="actions">
            <button type = "submit">{submitText}</button>
            <Link to={cancelTo}>Cancel</Link>
        </div>
    );
}