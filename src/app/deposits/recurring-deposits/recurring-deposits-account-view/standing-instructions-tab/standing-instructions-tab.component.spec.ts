/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { PendingApprovalService } from 'app/core/maker-checker/pending-approval.service';
import { MatDialog } from '@angular/material/dialog';
import { AccountTransfersService } from 'app/account-transfers/account-transfers.service';
import { RecurringDepositsService } from 'app/deposits/recurring-deposits/recurring-deposits.service';
import { SettingsService } from 'app/settings/settings.service';
import { StandingInstructionsTabComponent } from './standing-instructions-tab.component';

describe('StandingInstructionsTabComponent with maker-checker', () => {
  const held = { commandId: 9, rollbackTransaction: true };

  /**
   * Deletes an instruction with a dialog that is confirmed at once.
   * @param response What Fineract answers to the delete.
   */
  function deleteInstruction(response: any) {
    const handle = jest.fn((body: any) => body.rollbackTransaction === true);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { parent: { data: of({ recurringDepositsAccountData: { id: 20, clientId: 35 } }) } }
        },
        { provide: MatDialog, useValue: { open: () => ({ afterClosed: () => of({ delete: true }) }) } },
        { provide: RecurringDepositsService, useValue: {} },
        {
          provide: AccountTransfersService,
          useValue: {
            deleteStandingInstrucions: () => of(response),
            getStandingInstructions: () => of({ pageItems: [] })
          }
        },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } },
        { provide: PendingApprovalService, useValue: { handle } }
      ]
    });
    const component = TestBed.runInInjectionContext(() => new StandingInstructionsTabComponent());
    const reload = jest.spyOn(component, 'getStandingInstructions').mockImplementation(() => {});
    component.deleteStandingInstruction(7);
    return { handle, reload };
  }

  it('says that the delete waits for approval and does not reload the list', () => {
    const { handle, reload } = deleteInstruction(held);

    expect(handle).toHaveBeenCalledWith(held);
    expect(reload).not.toHaveBeenCalled();
  });

  it('reloads the list after the delete went through', () => {
    const { reload } = deleteInstruction({ resourceId: 7 });

    expect(reload).toHaveBeenCalledTimes(1);
  });
});
