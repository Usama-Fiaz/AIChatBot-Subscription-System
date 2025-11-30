export enum BillingCycle {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export class BillingCycleCalculator {
  public static calculateEndDate(startDate: Date, cycle: BillingCycle): Date {
    const endDate = new Date(startDate);
    if (cycle === BillingCycle.MONTHLY) {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    return endDate;
  }

  public static calculateRenewalDate(endDate: Date, cycle: BillingCycle): Date {
    const renewalDate = new Date(endDate);
    if (cycle === BillingCycle.MONTHLY) {
      renewalDate.setMonth(renewalDate.getMonth() + 1);
    } else {
      renewalDate.setFullYear(renewalDate.getFullYear() + 1);
    }
    return renewalDate;
  }
}

