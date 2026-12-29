/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { TestBed } from '@angular/core/testing';
import { UntypedFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { PendingApprovalService } from 'app/core/maker-checker/pending-approval.service';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';
import { CentersService } from '../centers.service';
import { EditCenterComponent } from './edit-center.component';

describe('EditCenterComponent', () => {
  it('passes the answer to the approval notifier and opens the center', () => {
    const held = { commandId: 9, rollbackTransaction: true };
    const handle = jest.fn();
    const navigate = jest.fn();
    const route = {
      data: of({ centerData: { id: 4, name: 'Center', status: { value: 'Active' }, staffOptions: [] } })
    };
    TestBed.configureTestingModule({
      providers: [
        UntypedFormBuilder,
        { provide: ActivatedRoute, useValue: route },
        { provide: Router, useValue: { navigate } },
        { provide: Dates, useValue: {} },
        { provide: CentersService, useValue: { executeEditCenter: () => of(held) } },
        {
          provide: SettingsService,
          useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy', businessDate: new Date(2026, 11, 29) }
        },
        { provide: PendingApprovalService, useValue: { handle } }
      ]
    });
    const component = TestBed.runInInjectionContext(() => new EditCenterComponent());
    component.ngOnInit();

    component.submit();

    expect(handle).toHaveBeenCalledWith(held);
    expect(navigate).toHaveBeenCalledWith(['../general'], { relativeTo: route });
  });
});
