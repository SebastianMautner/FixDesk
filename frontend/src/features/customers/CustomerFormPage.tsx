import { Link, useParams } from "react-router-dom";

import { PageHeader } from "../../shared/components/PageHeader";

/**
 * Shows the customer form page for creating or editing customer records.
 */
export function CustomerFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  return (
    <section>
      <PageHeader title={isEditMode ? "Edit Customer" : "Create Customer"} />

      <form>
        <label>
          Surname
          <input type="text" name="surname" />
        </label>

        <label>
          Name
          <input type="text" name="name" />
        </label>

        <label>
          Email
          <input type="email" name="email" />
        </label>

        <label>
          Phone
          <input type="tel" name="phone" />
        </label>

        <div className="actions">
          <button type="submit">Save Customer</button>
          <Link to="/customers">Cancel</Link>
        </div>
      </form>
    </section>
  );
}