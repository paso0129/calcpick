import ArticleSection from '@/components/calculator/ArticleSection';

const REG_Z_APPENDIX_J_URL = 'https://www.consumerfinance.gov/rules-policy/regulations/1026/j/';

export default function PersonalLoanGuide() {
  return (
    <section className="max-w-4xl mx-auto mb-12">
      <div className="bg-dark-surface border border-dark-border rounded-xl p-6 sm:p-8">
        <ArticleSection heading="Origination Fees and APR">
          <p>
            Many personal loans charge an origination fee, usually a percentage of the amount you
            borrow. Some lenders take it out of the loan before you get the money; others add it to
            the balance. The interest rate does not include this fee, but the APR does, which is why
            APR is the number to compare between lenders.
          </p>
          <p>
            This calculator estimates APR the way federal Truth in Lending rules describe: it finds
            the rate at which your scheduled payments equal the cash you actually receive, then
            multiplies the monthly rate by 12.{' '}
            <a
              href={REG_Z_APPENDIX_J_URL}
              className="text-accent-500 hover:text-accent-600 underline"
              rel="noopener noreferrer"
              target="_blank"
            >
              Source: Regulation Z, Appendix J
            </a>
          </p>
        </ArticleSection>

        <ArticleSection heading="Level Payment vs Fixed Principal Loans">
          <p>
            Most personal loans use level payments: the same amount every month, with more interest
            early on. A fixed principal loan pays the same principal each month plus interest on the
            remaining balance, so the first payment is the largest and payments fall over time.
            Because the balance drops faster, fixed principal loans cost less interest overall.
            Choose the method under More options to compare the two side by side.
          </p>
        </ArticleSection>

        <ArticleSection heading="Can I Use This for Other Loans?" level={3}>
          <p>
            Yes. Any fixed-rate loan with monthly payments works the same way, such as a debt
            consolidation, home improvement, or medical loan. Enter an amount up to $100,000, a term
            up to 84 months, and your rate. For a mortgage or a car loan, the mortgage and car payment
            calculators also include taxes, insurance, and other costs.
          </p>
        </ArticleSection>
      </div>
    </section>
  );
}
