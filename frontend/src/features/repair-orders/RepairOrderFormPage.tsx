import { useParams } from "react-router-dom";
import { FormActions } from "../../shared/components/FormActions";

export function RepairOrderFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  return (
    <section>
      <h1>{isEditMode ? "Edit Repair Order" : "Create Repair Order"}</h1>

      <form>
        <label>
          Customer ID
          <input type="number" name="customerId" />
        </label>

        <label>
          Device ID
          <input type="number" name="deviceId" />
        </label>

        <label>
          Issue Notes
          <textarea name="issueNotes" />
        </label>

        <label>
          Received At
          <input type="date" name="receivedAt" />
        </label>

        <label>
          Completed At
          <input type="date" name="completedAt" />
        </label>

        <label>
          Cost Estimation
          <input type="number" name="costEstimation" step="0.01" />
        </label>

        <label>
          Final Cost
          <input type="number" name="finalCost" step="0.01" />
        </label>

        <label>
          Status
          <select name="status" defaultValue="RECEIVED">
            <option value="RECEIVED">RECEIVED</option>
            <option value="IN_REPAIR">IN_REPAIR</option>
            <option value="WAITING_FOR_PARTS">WAITING_FOR_PARTS</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
        </label>

        <FormActions
          submitText="Save Repair Order"
          cancelTo="/repair-orders"
        />
      </form>
    </section>
  );
}