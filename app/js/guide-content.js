// The Money guide's articles: practical, UK-specific advice for running a household budget.
// Each section: id (for links), title, summary, and body HTML (trusted, written here).

export const GUIDE_SECTIONS = [
  {
    id: 'start',
    title: 'Your first budget in one evening',
    summary: 'Six steps from a blank page to a plan you can live with.',
    body: `<ol class="steps">
      <li><b>Gather three months of bank statements.</b> One month hides the quarterly and yearly bills; three shows most of them. Download them from your banking app as PDF or CSV.</li>
      <li><b>List every penny coming in, after deductions.</b> Use take-home pay from your payslip, plus Child Benefit, Universal Credit, maintenance and any side income. If your hours vary, use the lowest of the three months.</li>
      <li><b>List fixed bills next.</b> Rent or mortgage, council tax, energy, water, broadband, phones, insurance, childcare, loan and card repayments. Enter each exactly as it is paid — weekly, monthly or yearly — on the <a href="#/budget">Budget</a> page.</li>
      <li><b>Add the everyday costs.</b> Food, fuel, fares, pocket money, toiletries. Add up the supermarket and fuel lines on your statements and divide by the number of weeks.</li>
      <li><b>Add the costs that don’t come every month.</b> Christmas, birthdays, car servicing, school uniform, glasses, the TV licence. These are the ones that blow budgets; see <a href="#/guide?section=sinking">sinking funds</a>.</li>
      <li><b>Give every spare pound a job.</b> If money is left over, send it to an <a href="#/goals">emergency fund or goal</a> on payday. If you are short, trim wants first, then shop around for bills.</li>
    </ol>
    <p class="callout good">Don’t aim for perfect. A budget that is 90% right and checked every month beats a perfect spreadsheet you abandon in February.</p>`,
  },
  {
    id: 'convert',
    title: 'Weekly, four-weekly and monthly money',
    summary: 'Why £100 a week is £433 a month, not £400.',
    body: `<p>A year has 52 weeks but 12 months, so most months contain a little more than four weeks. Converting with “× 4” quietly under-counts weekly costs by about £33 a month for every £100 a week.</p>
    <div class="table-wrap"><table>
      <thead><tr><th>To get a monthly figure from…</th><th>Do this</th><th class="num">£100 becomes</th></tr></thead>
      <tbody>
        <tr><td>Weekly</td><td>× 52 ÷ 12</td><td class="num">£433.33</td></tr>
        <tr><td>Fortnightly</td><td>× 26 ÷ 12</td><td class="num">£216.67</td></tr>
        <tr><td>Every four weeks</td><td>× 13 ÷ 12</td><td class="num">£108.33</td></tr>
        <tr><td>Quarterly</td><td>÷ 3</td><td class="num">£33.33</td></tr>
        <tr><td>Yearly</td><td>÷ 12</td><td class="num">£8.33</td></tr>
      </tbody></table></div>
    <p><b>Paid every four weeks?</b> You get 13 paydays a year, so one calendar month has two. Plan the monthly budget on 12 and treat the extra payday as a gift to your savings. <b>Universal Credit</b> is paid monthly in arrears based on an assessment period, so its amount can change month to month — budget on a typical month and keep a small buffer.</p>
    <p>Kitty does these conversions for you: enter each line the way it is really paid and see it per week, month and year on the <a href="#/breakdown">breakdown</a> page.</p>`,
  },
  {
    id: 'rule',
    title: 'The 50/30/20 rule, adjusted for UK living costs',
    summary: 'A simple target for needs, wants and saving — and when to bend it.',
    body: `<p>The rule splits take-home pay three ways:</p>
    <ul>
      <li><b>50% needs</b> — housing, council tax, energy, water, food, getting to work, childcare, minimum debt payments.</li>
      <li><b>30% wants</b> — eating out, takeaways, subscriptions, hobbies, holidays, new clothes beyond the basics.</li>
      <li><b>20% savings and debt</b> — emergency fund, goals, pension top-ups and paying debt off faster than the minimum.</li>
    </ul>
    <p>In much of the UK, rent or a mortgage alone takes 30–40% of take-home pay, so needs often run at 60–70%. That is normal. What matters is the direction: aim to keep at least 10% going to savings, and nudge it up each time a pay rise or a paid-off debt frees money.</p>
    <p class="callout">If needs are above 70%, the budget has little room for a shock. Focus on the biggest fixed bills first — one switched tariff or renegotiated insurance policy saves more than a year of skipped coffees.</p>`,
  },
  {
    id: 'sinking',
    title: 'Sinking funds: the costs that aren’t monthly',
    summary: 'Put a twelfth aside each month and December stops being a crisis.',
    body: `<p>A sinking fund is a pot you pay into every month for a bill you know is coming. Many banks let you open named savings “spaces” or “pots” for free. Common ones for UK households:</p>
    <div class="table-wrap"><table>
      <thead><tr><th>Cost</th><th>Typical amount</th><th class="num">Set aside a month</th></tr></thead>
      <tbody>
        <tr><td>Christmas and birthdays</td><td>£500–£800 for a family</td><td class="num">£42–£67</td></tr>
        <tr><td>Car insurance</td><td>£500–£700 a year</td><td class="num">£42–£58</td></tr>
        <tr><td>MOT and service</td><td>MOT up to £54.85, service £150–£250</td><td class="num">£17–£25</td></tr>
        <tr><td>Vehicle tax</td><td>About £195–£200 a year for most newer cars</td><td class="num">£16</td></tr>
        <tr><td>TV licence</td><td>About £175–£180 a year</td><td class="num">£15</td></tr>
        <tr><td>Boiler service</td><td>£80–£120</td><td class="num">£7–£10</td></tr>
        <tr><td>School uniform, shoes and trips</td><td>£300–£400 per child</td><td class="num">£25–£33</td></tr>
        <tr><td>Glasses and dentist</td><td>£150–£300</td><td class="num">£13–£25</td></tr>
        <tr><td>Home and car repairs</td><td>Unpredictable</td><td class="num">£25–£50</td></tr>
      </tbody></table></div>
    <p>Add these on the Budget page with the frequency set to <b>Yearly</b>; Kitty turns each into its monthly amount so the true cost of running your home is visible.</p>`,
  },
  {
    id: 'emergency',
    title: 'Building an emergency fund',
    summary: 'How much, where to keep it, and what counts as an emergency.',
    body: `<p>An emergency fund stops a broken washing machine or a gap between jobs from going on a credit card. Build it in stages:</p>
    <ol class="steps">
      <li><b>Starter fund: £500–£1,000.</b> Enough for most car repairs and appliance failures.</li>
      <li><b>One month of essentials.</b> Your needs from the budget — housing, bills, food, transport.</li>
      <li><b>Three months of essentials</b> for most employed households; <b>six months</b> if you are self-employed, on a zero-hours contract, or the only earner.</li>
    </ol>
    <p>Keep it in an <b>easy-access savings account</b> separate from your current account, so it earns interest but isn’t spent by accident. Check the account is covered by the FSCS (up to £120,000 per person per banking group). Cash ISAs work too, and keep the interest tax-free.</p>
    <p class="callout">An emergency is unexpected, necessary and urgent. Christmas is not an emergency — that is what sinking funds are for.</p>`,
  },
  {
    id: 'bills',
    title: 'Cutting household bills without cutting corners',
    summary: 'The changes that save the most for the least effort.',
    body: `<ul class="facts">
      <li><b>Energy:</b> compare fixed tariffs with the Ofgem price cap each time it changes (January, April, July, October). Submit meter readings monthly if you don’t have a smart meter, and ask your supplier about the Warm Home Discount if you receive certain benefits.</li>
      <li><b>Broadband and mobile:</b> when your contract ends, prices usually jump. Haggle or switch. Once a phone is paid off, move to SIM-only and save £15–£25 a month. Many providers offer cheap <b>social tariffs</b> for people on Universal Credit and other benefits.</li>
      <li><b>Council tax:</b> live alone as an adult? You can claim a <b>25% single person discount</b>. Students, carers and people with a severe mental impairment may be disregarded. Check your band is right too.</li>
      <li><b>Water:</b> a water meter often saves money for small households. Every water company has a social tariff or payment help scheme.</li>
      <li><b>Insurance:</b> never auto-renew without checking. Get comparison quotes three to four weeks before renewal, when prices tend to be lowest.</li>
      <li><b>Subscriptions:</b> go through a month of bank statements and list every recurring payment. Cancel anything you haven’t used in the last month — you can always rejoin.</li>
      <li><b>Food:</b> plan meals for the week before you shop, check the cupboards first, and drop one brand level (own-brand often costs a third less).</li>
    </ul>`,
  },
  {
    id: 'couples',
    title: 'Couples, families and shared money',
    summary: 'Ways to share bills that feel fair to both of you.',
    body: `<p>Three common set-ups:</p>
    <ul>
      <li><b>All joint:</b> both pays go into one account. Simple, but agree a personal spending allowance each so nobody needs to ask permission for a haircut.</li>
      <li><b>Bills account:</b> each person pays a set amount into a joint account that covers rent, bills and food; the rest stays personal.</li>
      <li><b>Split by income:</b> each pays the same <i>percentage</i> of their take-home pay, so the lower earner isn’t left with nothing. Try the <a href="#/calculators?tool=split">fair split calculator</a>.</li>
    </ul>
    <p>If one of you earns under the Personal Allowance and the other is a basic-rate taxpayer, <b>Marriage Allowance</b> lets the lower earner transfer £1,260 of allowance, worth up to £252 a year. Married couples and civil partners can claim it from HMRC and backdate it up to four years.</p>
    <p>Working parents can use <b>Tax-Free Childcare</b>: for every £8 you pay in, the government adds £2, up to £2,000 per child per year (£4,000 for a disabled child).</p>`,
  },
  {
    id: 'debt',
    title: 'Debt: what to pay first',
    summary: 'Priority debts come before credit cards. Free help is available.',
    body: `<p><b>Priority debts</b> have the most serious consequences if unpaid, so they come first: rent or mortgage, council tax, gas and electricity, court fines, child maintenance, TV licence and HMRC tax. <b>Non-priority debts</b> — credit cards, overdrafts, personal loans, buy now pay later and catalogues — matter, but missing them can’t cost you your home or your liberty.</p>
    <p>Once every debt is getting at least its minimum payment, put any extra towards:</p>
    <ul>
      <li><b>The highest interest rate first</b> (the “avalanche”) — this saves the most money; or</li>
      <li><b>The smallest balance first</b> (the “snowball”) — quick wins that keep you motivated.</li>
    </ul>
    <p>The <a href="#/calculators?tool=debt">debt payoff calculator</a> shows how much an extra £25 or £50 a month saves.</p>
    <p class="callout over">If you are missing payments or borrowing to cover bills, get free, confidential advice from <b>StepChange</b>, <b>National Debtline</b> or <b>Citizens Advice</b>. In England and Wales the <b>Breathing Space</b> scheme can pause most interest, charges and enforcement for 60 days while you get advice. Avoid paid debt-management firms that charge fees for the same help.</p>`,
  },
  {
    id: 'support',
    title: 'Support worth checking you get',
    summary: 'Billions in help goes unclaimed every year.',
    body: `<ul class="facts">
      <li><b>Child Benefit</b> is paid for each child under 16 (or under 20 in approved education). If either parent earns over £60,000 some is taken back through tax — but still claim it to protect National Insurance credits.</li>
      <li><b>Universal Credit</b> can top up low or irregular earnings, including for working households with children or housing costs.</li>
      <li><b>Free school meals</b>, <b>Healthy Start</b> vouchers and <b>school uniform grants</b> from some councils.</li>
      <li><b>Council Tax Reduction</b> from your local council if you are on a low income.</li>
      <li><b>Pension Credit</b> for older households, which also unlocks help with heating and council tax.</li>
    </ul>
    <p>Use an independent, free benefits calculator such as those from Turn2us, Policy in Practice or entitledto (all listed on GOV.UK) to check in about ten minutes.</p>`,
  },
  {
    id: 'routine',
    title: 'A 20-minute monthly money routine',
    summary: 'Do this the day after payday and your budget stays true.',
    body: `<ol class="steps checklist">
      <li>Check last month on the <a href="#/spending">Spending</a> page: which categories went over, and why?</li>
      <li>Update any bills that changed — energy direct debits, insurance renewals, price rises.</li>
      <li>Move this month’s savings to your goals and sinking funds straight away.</li>
      <li>Look at the next 30 days for birthdays, MOTs, school trips and renewals.</li>
      <li>Download a backup from <a href="#/data">Your data</a>.</li>
      <li>Pick one bill to compare or haggle this month.</li>
    </ol>`,
  },
];
