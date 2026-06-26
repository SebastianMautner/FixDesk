import { Link } from "react-router-dom";

type PageHeaderAction = {
  label: string;
  to: string;
};

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: PageHeaderAction;
};

/**
 * Renders a reusable page header with a title, optional description, and optional action link.
 */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>

      {action ? (
        <Link className="button-link" to={action.to}>
          {action.label}
        </Link>
      ) : null}
    </header>
  );
}