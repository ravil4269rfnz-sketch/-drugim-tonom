"use client";

import { withdrawOwnSubmission } from "../app/profile/actions";

export function WithdrawSubmissionButton({ submissionId }: { submissionId: string }) {
  return (
    <form action={withdrawOwnSubmission} onSubmit={(event) => {
      if (!window.confirm("Отозвать обращение? Редакция прекратит его рассмотрение. Это действие нельзя отменить.")) {
        event.preventDefault();
      }
    }}>
      <input type="hidden" name="submission_id" value={submissionId} />
      <button className="secondary" type="submit">Отозвать обращение</button>
    </form>
  );
}
