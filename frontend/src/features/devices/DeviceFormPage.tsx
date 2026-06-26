import { useParams } from "react-router-dom";
import { FormActions } from "../../shared/components/FormActions";

import { FormActions } from "../../shared/components/FormActions";
import { PageHeader } from "../../shared/components/PageHeader";

/**
 * Shows the device form page for creating or editing registered device records.
 */
export function DeviceFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  return (
    <section>
      <PageHeader title={isEditMode ? "Edit Device" : "Create Device"} />

      <form>
        <label>
          Customer ID
          <input type="number" name="customerId" />
        </label>

        <label>
          Serial Number
          <input type="text" name="serialNumber" />
        </label>

        <label>
          Type
          <input type="text" name="type" />
        </label>

        <label>
          Brand
          <input type="text" name="brand" />
        </label>

        <label>
          Model
          <input type="text" name="model" />
        </label>

        <label>
          Notes
          <textarea name="notes" />
        </label>

        <FormActions
          submitText="Save Device"
          cancelTo="/devices"
        />
      </form>
    </section>
  );
}