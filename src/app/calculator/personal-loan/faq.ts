// FAQ shown on the page and in FAQPage JSON-LD. Keep existing questions unchanged; add new ones at the end.
export const FAQ_DATA = [
  {
    question: 'How is the monthly payment on a personal loan calculated?',
    answer:
      'The monthly payment is calculated using the standard amortization formula: M = P * [r(1+r)^n] / [(1+r)^n - 1], where P is the loan principal, r is the monthly interest rate (annual rate divided by 12), and n is the total number of monthly payments. This formula ensures each payment covers both interest and principal so the loan is fully repaid by the end of the term.',
  },
  {
    question: 'What is the difference between APR and interest rate?',
    answer:
      'The interest rate is the cost of borrowing the principal, expressed as a percentage. APR (annual percentage rate) includes the interest rate plus origination fees and other lender charges spread across the loan term. APR is always equal to or higher than the interest rate and gives a more accurate picture of the true cost. When comparing personal loan offers, always compare APR, not just the interest rate.',
  },
  {
    question: 'How much will a $50,000 personal loan cost per month?',
    answer:
      'A $50,000 personal loan at 10% APR for 60 months costs about $1,062 per month, with total interest of roughly $13,742. At 7% APR over 60 months it drops to about $990/month with $9,400 in interest. Use the calculator above to model exact payments for your rate and term — even a 1-2% rate difference adds up to thousands over the life of the loan.',
  },
  {
    question: 'What factors affect personal loan interest rates?',
    answer:
      'Several factors influence your rate: credit score (higher scores get lower rates), debt-to-income ratio, loan amount, loan term, employment history, and whether you apply with a co-signer. Rates typically range from about 6% for excellent credit to 36% for poor credit. Shopping around and comparing offers from multiple lenders can help you secure a better rate.',
  },
  {
    question: 'Should I choose a shorter or longer loan term?',
    answer:
      'A shorter term means higher monthly payments but significantly less total interest paid. A longer term lowers your monthly payment but increases the total cost of the loan. For example, a $15,000 loan at 8.5% costs about $1,364 in interest over 24 months versus $3,465 over 60 months. Choose a term that balances affordable payments with minimizing total interest.',
  },
  {
    question: 'What is an unsecured personal loan?',
    answer:
      'An unsecured personal loan does not require collateral such as a house or car. Approval and rate depend entirely on your creditworthiness — credit score, income, and existing debt. Most personal loans from banks, credit unions, and online lenders are unsecured. Because the lender has no asset to seize on default, rates are higher than secured loans like mortgages or auto loans.',
  },
  {
    question: 'How does an origination fee change my APR?',
    answer:
      'An origination fee is a one-time charge, usually a percentage of the loan. If it is deducted from the loan, you receive less cash but still repay the full amount. If it is added to the loan, you borrow more. Either way you pay more than the interest rate alone, so the APR is higher than the rate. For example, a $15,000, 36-month loan at 8.5% with a 5% fee deducted has an APR of about 12.03%. Enter your fee under More options to see your APR.',
  },
  {
    question: 'What is a fixed principal payment loan?',
    answer:
      'With fixed principal (equal principal) repayment, you pay the same amount of principal every month plus interest on the remaining balance. Payments start higher and fall each month, and total interest is lower than with level payments. On $15,000 at 8.5% for 36 months, the first payment is $522.92, the last is $419.50, and total interest is $1,965.60, compared with $2,046.50 for level payments.',
  },
  {
    question: 'How much do extra payments save?',
    answer:
      'Extra payments go straight to principal, so every later month charges interest on a smaller balance. The savings depend on your rate and how early you start. Enter an extra monthly amount under More options to see the new payoff time and total interest. Check first whether your lender charges a prepayment penalty.',
  },
];
