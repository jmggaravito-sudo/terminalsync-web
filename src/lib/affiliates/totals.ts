/** Totals come from the commissions themselves; the columns stored in
 *  affiliate_accounts are not updated by anything. */
export function withTotals<T extends object>(account: T, commissions: { amount: number | string; status: string }[]) {
  const sum = (statuses: string[]) =>
    Math.round(commissions.filter((c) => statuses.includes(c.status)).reduce((total, c) => total + Number(c.amount) * 100, 0)) / 100;
  return { ...account, total_earned: sum(["pending", "approved", "paid"]), total_paid: sum(["paid"]) };
}
