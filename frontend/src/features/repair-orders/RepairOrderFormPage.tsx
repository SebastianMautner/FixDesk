import { useParams } from "react-router-dom";
import { FormActions } from "../../shared/components/FormActions";

import { FormActions } from "../../shared/components/FormActions";
import { PageHeader } from "../../shared/components/PageHeader";

import { FormActions } from "../../shared/components/FormActions";
import { PageHeader } from "../../shared/components/PageHeader";

/**
 * Shows the repair order form page for creating or editing repair jobs.
 */
/**
 * Shows the repair order form page for creating or editing repair jobs.
 */
export function RepairOrderFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  return (
    <section>
      <PageHeader
        title={isEditMode ? "Edit Repair Order" : "Create Repair Order"}
      />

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