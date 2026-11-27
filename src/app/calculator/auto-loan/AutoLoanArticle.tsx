import { ReactNode } from 'react';

// Article text for the Car Payment page. Existing paragraphs are kept as they were.
export default function AutoLoanArticle(): ReactNode {
  return (
        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 sm:p-8 mb-8">
          <article className="prose prose-invert max-w-none">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              How Does an Auto Loan Calculator Work?
            </h2>
            <p className="text-text-secondary mb-4">
              An auto loan calculator uses the standard amortization formula to determine your monthly
              car payment. It takes into account the vehicle price, your down payment, any trade-in
              value, the loan term (in months), and the annual interest rate (APR). By subtracting
              your down payment and trade-in value from the vehicle price, the calculator determines
              the principal loan amount.
            </p>
            <p className="text-text-secondary mb-4">
              The monthly payment is then calculated using the formula:
            </p>
            <div className="bg-dark-elevated border border-dark-border rounded-lg p-4 mb-4">
              <p className="text-text-primary font-mono text-sm text-center">
                M = P &times; [r(1 + r)<sup>n</sup>] / [(1 + r)<sup>n</sup> - 1]
              </p>
              <p className="text-text-tertiary text-xs text-center mt-2">
                Where M = monthly payment, P = principal, r = monthly interest rate, n = number of payments
              </p>
            </div>
            <p className="text-text-secondary mb-4">
              Each monthly payment is split between principal and interest. In the early months, a
              larger portion goes toward interest. As you pay down the principal, more of each payment
              goes toward reducing the balance. The amortization schedule above shows this breakdown
              for every month of your loan.
            </p>

            <h3 className="text-xl font-semibold text-text-primary mt-6 mb-3">
              Tips for Getting the Best Auto Loan
            </h3>
            <ul className="text-text-secondary space-y-2 mb-4">
              <li>
                <strong className="text-text-primary">Check your credit score</strong> before applying.
                A higher score qualifies you for lower interest rates.
              </li>
              <li>
                <strong className="text-text-primary">Compare offers</strong> from banks, credit unions,
                and dealerships to find the best rate.
              </li>
              <li>
                <strong className="text-text-primary">Choose a shorter loan term</strong> if you can
                afford higher monthly payments -- you will pay significantly less in total interest.
              </li>
              <li>
                <strong className="text-text-primary">Put at least 20% down</strong> on a new vehicle
                to avoid negative equity and reduce your loan amount.
              </li>
              <li>
                <strong className="text-text-primary">Consider the total cost</strong>, not just the
                monthly payment. A longer term has lower payments but much higher total interest.
              </li>
            </ul>
                      <h2 className="text-2xl font-bold text-text-primary mt-8 mb-4">
              Sales Tax, Fees, and Your Out-the-Door Price
            </h2>
            <p className="text-text-secondary mb-4">
              The sticker price is not what you finance. Sales tax, dealer fees such as a doc fee,
              and title and registration fees are usually added, and a manufacturer rebate comes
              off. That total is the out-the-door price. Your down payment and trade-in are then
              subtracted to give the amount financed. Tax rules for vehicles differ by state and
              some states use a separate vehicle tax instead of general sales tax, so enter the
              rate and fees from your dealer quote under More options.
            </p>
            <p className="text-text-secondary mb-4">
              In the results, Total Repaid is the sum of your loan payments. Total Cost is everything
              you pay for the car: the out-the-door price plus the loan interest, which is the same as
              your down payment, your trade-in equity, and all loan payments added together.
            </p>
            <h3 className="text-xl font-semibold text-text-primary mt-6 mb-3">
              How a Trade-In Changes Sales Tax
            </h3>
            <p className="text-text-secondary mb-4">
              In many states the trade-in value is subtracted before sales tax is charged, so you
              pay tax only on the difference. On a $35,000 car with an $8,000 trade-in at a 7%
              rate, that is the difference between tax on $27,000 and tax on $35,000. Some states
              do not give this credit. Use the &ldquo;Trade-in lowers taxable price&rdquo; option
              to match your state.
            </p>
            <h3 className="text-xl font-semibold text-text-primary mt-6 mb-3">
              Trading In a Car You Still Owe Money On
            </h3>
            <p className="text-text-secondary mb-4">
              If you still have a loan on your trade-in, the dealer pays it off. When you owe more
              than the car is worth, the extra amount (negative equity) is added to your new loan.
              Enter the amount you owe to see how it changes your amount financed and payment.
            </p>
          </article>
        </div>
  );
}
