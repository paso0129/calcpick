// FAQ shown on the page and in FAQPage JSON-LD. Keep existing questions unchanged; add new ones at the end.
export const FAQ_ITEMS = [
  {
    question: 'How is a monthly mortgage payment calculated?',
    answer:
      'A monthly mortgage payment is calculated using the loan principal (home price minus down payment), the annual interest rate divided by 12, and the total number of monthly payments. The standard formula is M = P[r(1+r)^n]/[(1+r)^n-1], where M is the monthly payment, P is the principal, r is the monthly interest rate, and n is the number of payments. Property tax and homeowners insurance are then added to determine your total monthly housing cost.',
  },
  {
    question: 'What is PITI and why does it matter?',
    answer:
      'PITI stands for Principal, Interest, Taxes, and Insurance — the four components of your monthly mortgage payment. Principal and interest pay down the loan itself. Taxes are local property taxes, typically held in escrow by your lender. Insurance is homeowners insurance, also usually escrowed. Lenders qualify you based on PITI (not just principal and interest), so this is the number that actually determines what house you can afford.',
  },
  {
    question: 'How much house can I afford?',
    answer:
      'A common rule is the 28/36 rule: your monthly PITI should be at most 28% of gross monthly income, and total debt payments (PITI plus car loans, student loans, credit cards) should be at most 36%. For example, with $8,000/month gross income, target PITI under $2,240. Use this calculator to test different home prices against your budget — and remember to leave room for maintenance, HOA fees, and unexpected costs.',
  },
  {
    question: 'How much down payment do I need for a mortgage?',
    answer:
      'The minimum down payment depends on the loan type, the lender, and your credit, and both conventional and FHA loans have options with small down payments. Check the minimum with your lender. On a conventional loan, putting down 20% or more usually means you do not pay private mortgage insurance (PMI), which can save you a meaningful amount each month. A larger down payment also means lower monthly payments and less total interest paid over the life of the loan.',
  },
  {
    question: 'Should I choose a 15-year or 30-year mortgage?',
    answer:
      'A 15-year mortgage has higher monthly payments but saves significantly on total interest. A 30-year mortgage has lower monthly payments, making it more affordable month-to-month, but you pay more interest over the life of the loan. For example, on a $280,000 loan at 6.5%, a 15-year term saves over $150,000 in interest compared to a 30-year term. Choose based on your monthly budget and long-term financial goals.',
  },
  {
    question: 'What factors affect my mortgage interest rate?',
    answer:
      'Mortgage interest rates are influenced by your credit score, down payment size, loan term, loan type (fixed vs. adjustable), and current market conditions. A higher credit score (740+) typically qualifies you for the best rates. Larger down payments can also secure lower rates. Shopping around and comparing offers from multiple lenders can help you find the most competitive rate available.',
  },
  {
    question: 'When does PMI go away?',
    answer:
      'On a conventional loan, PMI ends automatically when your balance is scheduled to reach 78% of the original value of your home, as long as you are current on payments. If that has not happened by the middle of the loan term, it ends the month after the midpoint (after 15 years on a 30-year loan). You can also ask your lender to cancel PMI once your balance reaches 80% of the original value. "Original value" is generally the lower of the purchase price and the appraised value. FHA and VA loans have different rules.',
  },
  {
    question: 'Do HOA fees count in my mortgage payment?',
    answer:
      'HOA fees are usually paid to your homeowners association, not to your lender, so they are not part of PITI. They are still a monthly cost of owning the home, so this calculator adds them to your total monthly payment when you enter them under More options.',
  },
  {
    question: 'How is FHA mortgage insurance different from PMI?',
    answer:
      'FHA loans charge a mortgage insurance premium (MIP) set by HUD instead of private mortgage insurance. There is an upfront premium, usually added to the loan amount, and an annual premium paid monthly. The PMI cancellation rules for conventional loans do not apply to FHA loans, so check your Loan Estimate for your rates and how long MIP lasts. Choose FHA under More options and enter those rates to include them.',
  },
  {
    question: 'What is the VA funding fee?',
    answer:
      'The VA funding fee is a one-time charge on VA-backed home loans. It is a percentage of the loan amount that depends on your down payment and whether you have used the VA home loan benefit before, and it is usually added to the loan. Some borrowers do not pay it, such as veterans receiving VA compensation for a service-connected disability. VA loans do not charge monthly mortgage insurance. This calculator uses the rates published on VA.gov.',
  },
];
