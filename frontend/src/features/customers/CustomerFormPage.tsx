import { useParams } from "react-router-dom";
import { FormActions } from "../../shared/components/FormActions";

export function CustomerFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  return (
    <section>
      <h1>{isEditMode ? "Edit Customer" : "Create Customer"}</h1>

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

        <FormActions
          submitText="Save Customer"
          cancelTo="/customers"
        />
      </form>
    </section>
  );
}