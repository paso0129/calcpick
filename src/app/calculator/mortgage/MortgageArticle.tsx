import ArticleSection from '@/components/calculator/ArticleSection';
import FaqList from '@/components/calculator/FaqList';
import { FAQ_ITEMS } from './faq';
import VaFeeTable from './VaFeeTable';

const CFPB_PMI_URL =
  'https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/';

interface MortgageArticleProps {
  /** null until mounted; rule-based text is drawn only when its rule is usable today. */
  today: string | null;
}

export default function MortgageArticle({ today }: MortgageArticleProps) {
  return (
    <div className="bg-dark-surface border border-dark-border rounded-xl p-6 sm:p-8">
      <h2 className="text-2xl font-bold text-text-primary mb-4">How Does a Mortgage Calculator Work?</h2>
      <p className="text-text-secondary leading-relaxed mb-6">
        A mortgage calculator helps you estimate your monthly housing costs before you commit
        to a home loan. It uses the standard amortization formula to break down each payment
        into principal and interest, then adds property taxes and homeowners insurance to give
        you a complete picture of your monthly obligation. By adjusting the home price, down
        payment, loan term, and interest rate, you can quickly compare different scenarios to
        find a mortgage that fits your budget. Understanding these numbers upfront helps you
        shop for homes with confidence and negotiate better terms with lenders.
      </p>

      <ArticleSection heading="What Is Included in a Monthly Mortgage Payment (PITI)?">
        <p>
          PITI is principal, interest, property taxes, and homeowners insurance. If your down
          payment is less than 20% on a conventional loan, private mortgage insurance (PMI) is
          usually added too. HOA dues are paid separately to the association, so they are not
          part of PITI, but they are still a monthly cost. This calculator shows each piece and
          adds them into one monthly total.
        </p>
      </ArticleSection>

      <ArticleSection heading="PMI: When You Pay It and When It Ends" level={3}>
        <p>
          On a conventional loan, PMI applies when you borrow more than 80% of the home&apos;s
          value. PMI rates depend on your credit score and down payment, so enter the rate from
          your Loan Estimate under More options.
        </p>
        <p>
          Under federal rules, PMI ends automatically when your balance is scheduled to reach
          78% of the home&apos;s original value, or the month after the loan&apos;s midpoint,
          if you are current on payments. You can ask to cancel it once your balance reaches
          80%. Extra payments can move that request date earlier.{' '}
          <a href={CFPB_PMI_URL} className="text-accent-500 hover:text-accent-600 underline" rel="noopener noreferrer" target="_blank">
            Source: CFPB
          </a>
        </p>
      </ArticleSection>

      <ArticleSection heading="Extra and Biweekly Payments" level={3}>
        <p>
          Any extra amount you pay goes straight to principal, so later payments carry less
          interest. Paying half your payment every two weeks adds up to 26 half-payments, or 13
          full payments a year. This calculator models that as one extra payment spread over
          the year, which is how it works when your servicer applies each half-payment as soon
          as it arrives.
        </p>
      </ArticleSection>

      <ArticleSection heading="FHA and VA Loans" level={3}>
        <p>
          FHA loans replace PMI with an FHA mortgage insurance premium: an upfront premium that is
          usually added to the loan, plus an annual premium paid monthly. Rates come from HUD, so enter
          the ones on your Loan Estimate. VA loans have no monthly mortgage insurance, but most
          borrowers pay a one-time funding fee that is added to the loan. Veterans who receive VA
          compensation for a service-connected disability are among those who do not pay it.
        </p>
        <VaFeeTable today={today} />
      </ArticleSection>

      <FaqList items={FAQ_ITEMS} />
    </div>
  );
}
