# **The Skok Protocol: An Operational Encyclopedia on SaaS Creation, Scaling, and Management**

## **Introduction: The New Physics of Business Software**

The advent of the Software-as-a-Service (SaaS) model introduced a paradigmatic shift not only in technology distribution but in the fundamental structure of "business physics." Unlike traditional software licensing models, where revenue and costs are temporally aligned at the moment of transaction, SaaS operates on a temporal dislocation: costs are incurred immediately, while revenue is recognized over a long time horizon.1 David Skok, General Partner at Matrix Partners and a serial entrepreneur, has codified the laws governing this model. His philosophies, often summarized under the term "SaaS Metrics 2.0," are not merely operational suggestions but mathematical imperatives that determine a startup's life or death.1

This document serves as a comprehensive knowledge base for a virtual assistant modeled on Skok's thinking. It aggregates, synthesizes, and expands upon fundamental principles regarding unit economics, the startup lifecycle, sales engineering, and corporate governance. The central thesis of the Skok doctrine is that startups operate in a race against time where capital efficiency and process repeatability must rigorously precede the scaling phase.3 Violating this order—often defined as "hitting the gas too soon"—is identified as the primary cause of failure in the sector.4

## ---

**Part I: Financial Architecture and SaaS Metrics 2.0**

### **1.1 The Decoupling of Revenue and Expenses: The "Cash Flow Trough"**

A deep understanding of the SaaS model begins with recognizing the "Cash Flow Trough." In a traditional business, selling more generally means having more available cash. In SaaS, paradoxically, an acceleration in sales growth initially leads to a deepening of cash losses. This phenomenon occurs because acquiring a new customer involves an immediate outlay (Customer Acquisition Cost \- CAC), while the customer repays that investment only through monthly or annual fees spread over time.2

Managing this "trough" is a primary task for the CEO and CFO. Skok highlights how many investors and boards, accustomed to traditional models, misinterpret increasing losses as a negative signal. Conversely, if unit economics (LTV:CAC) are solid, an increase in short-term losses indicates a virtuous investment that will generate significant future cash flows.2

### **1.2 Critical Definitions: Bookings vs. Revenue vs. Billings**

One of the most common confusions in the early stages of a SaaS startup concerns the distinction between *Bookings*, *Revenue*, and *Billings*. Skok and collaborators like Ron Gill (NetSuite) insist on a clear separation to maintain operational clarity 1:

| Metric | Definition and Operational Implication |
| :---- | :---- |
| **Bookings** | Represents the total value of contracts signed with customers. It is a *forward-looking* indicator of sales health. However, Skok warns that a high bookings number can be misleading if composed of multi-year contracts with non-normalized upfront payments. The best practice is to replace old "Bookings" with **Net New ARR**. |
| **Revenue** | Refers to revenue recognized according to GAAP principles. Since the service is delivered over time, revenue is "spread" over the contract duration. This metric often lags behind actual commercial performance. |
| **Billings** | Represents the money actually collected. It has a direct impact on the balance sheet (Deferred Revenue) and operating cash flow. |

### **1.3 MRR and ARR: The Heartbeat of the Company**

Monthly Recurring Revenue (MRR) and its annualized version (ARR) are the "compass" metrics for any subscription business. Skok emphasizes that observing only the total MRR number is insufficient; one must disaggregate MRR movement into its vector components to understand the real growth dynamic 5:

1. **New ARR:** The value of contracts acquired from new customers in the period.  
2. **Expansion ARR:** The increase in value of existing contracts (upselling, cross-selling, usage increase).  
3. **Churned ARR:** The value lost due to customer cancellations.  
4. **Contraction ARR:** The reduction in value of existing contracts (often aggregated with Churn).

The formula for **Net New ARR** thus becomes the fundamental equation for growth:

$$\\text{Net New ARR} \= \\text{New ARR} \+ \\text{Expansion ARR} \- \\text{Churned ARR}$$  
Skok argues that a healthy company cannot depend solely on *New ARR* to grow; it must activate the *Expansion ARR* engine to compensate for physiological losses.5

## ---

**Part II: The Mathematics of Survival (Unit Economics)**

Skok's analysis is distinguished by the mathematical rigor applied to the relationship between the value of a customer and the cost to acquire them. These are not simple ratios but formulas that must include variables often overlooked, such as Gross Margin.

### **2.1 Customer Acquisition Cost (CAC)**

CAC calculation is often underestimated by startups. Skok warns against the practice of counting only advertising expenses ("Program Spend"). An honest and useful CAC calculation must be "fully loaded" 5:

$$\\text{CAC} \= \\frac{\\text{Total Sales \\& Marketing Expenses}}{\\text{Number of New Customers Acquired}}$$  
Expenses must include:

* Salaries, commissions, and bonuses for all sales and marketing staff.  
* Overhead (rent, equipment) allocated to these departments.  
* Software tool expenses (CRM, Marketing Automation).  
* Expenses for events, advertising, and content creation.

### **2.2 Lifetime Value (LTV) and the Importance of Gross Margin**

Lifetime Value represents the net profit the company will realize from a customer over the entire duration of the relationship. The most critical error identified by Skok is calculating LTV based on Revenue rather than Gross Profit. A company with a 90% gross margin has a radically different risk and value profile than one with a 40% margin.5

#### **The Simple Formula**

For companies with linear churn and no revenue expansion:

$$\\text{LTV} \= \\frac{\\text{ARPA} \\times \\text{Gross Margin \\%}}{\\text{Customer Churn Rate}}$$  
*Where ARPA is the monthly Average Revenue Per Account.*

#### **The Advanced Formula (Skok/Reiss)**

Skok, along with partner Stan Reiss, derived a more complex formula for situations where there is revenue growth over time (Negative Churn). This formula reveals the non-linear nature of value in the presence of expansion 5:

$$\\text{LTV} \= \\frac{a}{c} \+ \\frac{m(1-c)}{c^2}$$

* $a$ \= Initial monthly ARPA $\\times$ GM%  
* $m$ \= Monthly growth in ARPA per account $\\times$ GM% (in absolute value, not percentage)  
* $c$ \= Monthly Customer Churn Rate %

The revolutionary aspect of this formula is the presence of $c^2$ in the denominator of the second term. This implies that **LTV is exponentially sensitive to the churn rate** when there is a growth component ($m$). Small improvements in customer retention have a massive impact on the company's total value.5

### **2.3 The Golden Rules of Viability**

Skok establishes two fundamental guardrails to determine if a SaaS startup is ready to scale 5:

1. **LTV:CAC Ratio \> 3**: The value of a customer must be at least three times the cost to acquire them.  
   * If $\< 3$: The model is likely unsustainable.  
   * If $\> 5$: The company might be growing too slowly; Skok suggests this indicates under-investment in marketing and sales.  
2. Months to Recover CAC \< 12 Months: The time required to recover the acquisition cost via monthly profits should be less than a year.

   $$\\text{Months to Recover} \= \\frac{\\text{CAC}}{\\text{MRR} \\times \\text{GM\\%}}$$

   This is a liquidity risk indicator. While large companies may tolerate longer periods, startups relying on dilutive capital need rapid recovery to self-finance growth.6

## ---

**Part III: The Churn Phenomenon and Asymptotic Growth**

Skok describes churn as the single most determinant factor for a SaaS company's long-term success or failure. It is not just a retention metric, but a mathematical limit on the company's maximum size.

### **3.1 The Asymptotic Limit of Growth**

There is a direct relationship between churn rate and the revenue ceiling a company can reach. As the installed base grows, the dollar amount lost to churn increases. Inevitably, a point is reached where lost revenue equals the new revenue brought in by the sales team.7

$$\\text{Max ARR} \= \\frac{\\text{New ARR added per period}}{\\text{Churn Rate \\%}}$$  
To break through this ceiling, the solution is not just selling more (which becomes increasingly difficult), but reducing churn.

### **3.2 Negative Churn: The Holy Grail**

The ultimate solution to the churn problem is "Negative Churn" (or Net Negative Churn). This occurs when Expansion ARR (upsell/cross-sell) exceeds Churned ARR. Skok identifies two main levers to achieve this 7:

1. **Multi-Axis Pricing (Usage-Based):** Tying price to a usage metric that grows naturally with customer success (e.g., number of contacts, storage).  
2. **Upsell/Cross-sell:** Having more powerful versions of the product or additional modules to sell to the installed base.

## ---

**Part IV: The 9-Step Startup Roadmap**

Skok critiques the pure "Lean Startup" approach in B2B, arguing that finding Product-Market Fit (PMF) is not enough. There is a critical "missing phase" between PMF and Scaling. He proposes a roadmap in 9 steps, divided into three macro-phases 3:

### **Phase 1: Search for Product-Market Fit (PMF)**

1. **Test Hypothesis:** Define the problem and solution.  
2. **Prove the Value:** Validate that the product effectively solves the problem.  
3. **Prove it can be sold:** Acquire the first few paying customers. Skok emphasizes that founders must sell personally in this phase to hear objections "unfiltered".3

### **Phase 2: Search for a Repeatable, Scalable, and Profitable Growth Model**

4. **Find a Repeatable Sales Motion:** Create a sales playbook. Answer the question: "Can we find and close customers predictably?".6  
5. **Prove "Non-Founders" can sell:** A crucial test. Founders have a "reality distortion field." If a professional salesperson ("coin-operated"), armed only with the playbook, cannot sell, the model is not scalable.6  
6. **Make it Scalable:** Remove bottlenecks in the funnel (lead gen, onboarding).  
7. **Ensure Customer Success (Churn Control):** Repair the "leaky bucket" before pouring in more water.  
8. **Make it Profitable (Unit Economics):** Verify LTV:CAC \> 3 and acceptable Payback Period.

### **Phase 3: Scaling the Business**

9. **Hit the Gas:** Only after passing the first 8 steps should one invest aggressively in hiring and marketing.6

## ---

**Part V: Sales Engineering and the "Sales Learning Curve"**

Skok applies engineering principles to building the sales organization, drawing heavily on the "Sales Learning Curve" (SLC) concept theorized by Mark Leslie and Charles Holloway.10

### **5.1 Hiring Phases and Sales Profiles**

A classic mistake is hiring a VP of Sales or traditional salespeople too early. The type of salesperson needed changes drastically based on the SLC phase 12:

| SLC Phase | Objective | Required Sales Profile | Characteristics |
| :---- | :---- | :---- | :---- |
| **Initiation** | Discover sales process, adapt product. | **The Pathfinder** | Comfortable with chaos, needs no script. Listens to customers and feeds back to product. |
| **Transition** | Formalize process, create playbook. | **The Settler** | Can take what the Pathfinder sketched and turn it into a repeatable process. |
| **Execution** | Maximize revenue predictably. | **The Coin-Operated** | Needs a defined territory, clear comp plan, scripts. Executes perfectly but fails without support. |

### **5.2 When to Hire a VP of Sales**

Skok is categorical: **never hire a traditional VP of Sales until you have a repeatable sales process**. A VP of Sales is a process manager; if the process does not exist, they will fail to create it (as their skillset is usually execution, not exploration).12

### **5.3 Onboarding and Ramp Time**

Recruiting must be treated as a funnel. Skok notes that ramp time—the time for a salesperson to become fully productive—is a critical metric. It often takes 3-4 months, or up to 6-9 months for enterprise sales. Reducing ramp time through effective onboarding is a powerful lever for capital efficiency.15

## ---

**Part VI: Funnel Optimization and Pricing Strategy**

### **6.1 Identifying and Removing Funnel Blockages**

Skok suggests a diagnostic approach to the sales funnel. The key question is: *"What stops us from increasing sales by 5x?"* The answer reveals "Blockage Points".18 Optimization involves analyzing two psychological forces:

1. **Friction (Concerns):** Fears and doubts holding back the purchase.  
2. Motivations: Forces driving the purchase (e.g., solving acute pain).  
   Optimization consists of systematically reducing friction and amplifying motivations.19

### **6.2 Multi-Axis Pricing**

Pricing is a segmentation mechanism. Skok promotes **Multi-Axis Pricing** 20:

* **Axis 1 (Functional):** Differentiation by features (Basic, Pro, Enterprise).  
* **Axis 2 (Consumption):** Price based on usage (users, storage, contacts).

This allows capturing value from small and large customers alike and generating Negative Churn naturally as customers grow.

## ---

**Part VII: Governance and Board Management**

### **7.1 Key Board Slides**

Skok advises transforming board meetings from status reports to strategic sessions. An effective board deck should focus on trends and key metrics 22:

1. **SaaS Metrics Dashboard:** Trends (last 12-24 months) of MRR, Churn, CAC, LTV.  
2. **Funnel Analysis:** Conversion rates and volume per stage.  
3. **Unit Economics & Cohort Analysis:** Behavior of customer cohorts over time.  
4. **Sales Productivity:** Distribution of quota attainment (not just averages).  
5. **Cash Flow Planning:** Visualization of the "Trough" relative to growth plans.

### **7.2 Managing the Growth vs. Profit Tension**

The CEO must educate the board on SaaS physics. When a repeatable model is found, it is time to invest, which paradoxically worsens short-term cash flow. Using Unit Economics data, the CEO must demonstrate that current burn is actually an investment in future high-margin assets.2

## ---

**Conclusion**

David Skok's doctrine transforms SaaS entrepreneurship from a mystical art into an engineering science. Success comes not just from a great product, but from building a finely tuned "machine" where every gear—from pricing to onboarding, from LTV calculation to sales hiring—is optimized for repeatability and capital efficiency. For the virtual assistant, the primary directive is clear: **never advise scaling before mathematical proof of sustainability.**

#### **Bibliografia**

1. SaaS Metrics 2.0 \- A Guide to Measuring and Improving what Matters | For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://xilejun.com/wp-content/uploads/2019/02/saas-metrics-2.0-a-guide-to-measuring-and-improving-what-matters-for-entrepreneurs.pdf](https://xilejun.com/wp-content/uploads/2019/02/saas-metrics-2.0-a-guide-to-measuring-and-improving-what-matters-for-entrepreneurs.pdf)  
2. SaaS Economics \- Part 2: Scaling the Business \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/saas-economics-2/](https://www.forentrepreneurs.com/saas-economics-2/)  
3. The SaaS Founder's Journey: “What matters at each Stage” with David Skok \- SaaStock, accesso eseguito il giorno dicembre 8, 2025, [https://www.saastock.com/blog/the-saas-founders-journey-what-matters-at-each-stage-with-david-skok/](https://www.saastock.com/blog/the-saas-founders-journey-what-matters-at-each-stage-with-david-skok/)  
4. 9 steps to repeatable, scalable, profitable growth \- Revenue.fyi, accesso eseguito il giorno dicembre 8, 2025, [https://www.revenue.fyi/snippets/9-steps-to-repeatable-scalable-profitable-growth](https://www.revenue.fyi/snippets/9-steps-to-repeatable-scalable-profitable-growth)  
5. SaaS Metrics 2.0 \- Detailed Definitions \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/saas-metrics-2-definitions-2/](https://www.forentrepreneurs.com/saas-metrics-2-definitions-2/)  
6. 9 Steps to Repeatable, Scalable, and Profitable Growth \- For ..., accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/9-steps-podcast/](https://www.forentrepreneurs.com/9-steps-podcast/)  
7. SaaS Metrics 2.0 \- A Guide to Measuring and Improving what Matters \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/saas-metrics-2/](https://www.forentrepreneurs.com/saas-metrics-2/)  
8. Unlocking the Path to Negative Churn \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/why-churn-is-critical-in-saas/](https://www.forentrepreneurs.com/why-churn-is-critical-in-saas/)  
9. 9 Steps to Repeatable, Scalable, & Profitable Growth | PPTX, accesso eseguito il giorno dicembre 8, 2025, [https://www.slideshare.net/slideshow/9-steps-to-repeatable-scalable-profitable-growth-228652889/228652889](https://www.slideshare.net/slideshow/9-steps-to-repeatable-scalable-profitable-growth-228652889/228652889)  
10. Startups Need a Special Learning Curve for Sales | Stanford Graduate School of Business, accesso eseguito il giorno dicembre 8, 2025, [https://www.gsb.stanford.edu/insights/startups-need-special-learning-curve-sales](https://www.gsb.stanford.edu/insights/startups-need-special-learning-curve-sales)  
11. The Sales Learning Curve: Getting Sales Process, Skills and Tools Right, accesso eseguito il giorno dicembre 8, 2025, [https://www.richardson.com/blog/sales-learning-curve-getting-sales-process-skills-tools-right-full-scale-product-launch/](https://www.richardson.com/blog/sales-learning-curve-getting-sales-process-skills-tools-right-full-scale-product-launch/)  
12. Building a Sales & Marketing Machine \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/sales-marketing/](https://www.forentrepreneurs.com/sales-marketing/)  
13. SaaStr Podcasts for the Week with Matrix Partners and EZPR — February 21, 2020, accesso eseguito il giorno dicembre 8, 2025, [https://www.saastr.com/saastr-podcasts-for-the-week-with-matrix-partners-and-ezpr-february-21-2020/](https://www.saastr.com/saastr-podcasts-for-the-week-with-matrix-partners-and-ezpr-february-21-2020/)  
14. David Skok: The Metrics Every SaaS Company Should Be Tracking \- Intercom, accesso eseguito il giorno dicembre 8, 2025, [https://www.intercom.com/blog/podcasts/david-skok-on-the-metrics-every-saas-company-should-be-tracking/](https://www.intercom.com/blog/podcasts/david-skok-on-the-metrics-every-saas-company-should-be-tracking/)  
15. Modeling Sales Rep Ramp in SaaS Startups, accesso eseguito il giorno dicembre 8, 2025, [https://davidcummings.org/2014/06/10/modeling-sales-rep-ramp-in-saas-startups/](https://davidcummings.org/2014/06/10/modeling-sales-rep-ramp-in-saas-startups/)  
16. David Skok: 12 Key Levers of SaaS Success (Video \+ Transcript) \- SaaStr, accesso eseguito il giorno dicembre 8, 2025, [https://www.saastr.com/david-skok-12-key-levers-saas-success-video-transcript/](https://www.saastr.com/david-skok-12-key-levers-saas-success-video-transcript/)  
17. SaaStr Podcast \#180: David Skok, GP @ Matrix Partners Shares The Right Way To Analyze Sales Rep Productivity, accesso eseguito il giorno dicembre 8, 2025, [https://www.saastr.com/saastr-podcast-180-david-skok-gp-matrix-partners-shares-the-right-way-to-analyze-sales-rep-productivity/](https://www.saastr.com/saastr-podcast-180-david-skok-gp-matrix-partners-shares-the-right-way-to-analyze-sales-rep-productivity/)  
18. Customer Acquisition: Maximizing your Funnel \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/sales-funnel/](https://www.forentrepreneurs.com/sales-funnel/)  
19. Improving Your Sales Funnel. Driving Traffic to your Site | by David Skok | Matrix Partners Viewpoints | Medium, accesso eseguito il giorno dicembre 8, 2025, [https://medium.com/for-entrepreneurs/improving-your-sales-funnel-a-case-study-f81a6acf8d00](https://medium.com/for-entrepreneurs/improving-your-sales-funnel-a-case-study-f81a6acf8d00)  
20. Scalable Pricing: A Key Tool For SaaS Success \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/multi-axis-pricing-a-key-tool-for-increasing-saas-revenue/](https://www.forentrepreneurs.com/multi-axis-pricing-a-key-tool-for-increasing-saas-revenue/)  
21. How Sales Complexity Impacts your Startup's Viability \- For Entrepreneurs, accesso eseguito il giorno dicembre 8, 2025, [https://www.forentrepreneurs.com/sales-complexity/](https://www.forentrepreneurs.com/sales-complexity/)  
22. SaaS Board Meeting Essentials | PDF | Finance & Money Management | Computers \- Scribd, accesso eseguito il giorno dicembre 8, 2025, [https://www.scribd.com/document/666960390/serenacapital-boarddecktemplatev4-170320174543](https://www.scribd.com/document/666960390/serenacapital-boarddecktemplatev4-170320174543)  
23. Startup Board Deck Templates 2.0 \- NextView | PDF \- Slideshare, accesso eseguito il giorno dicembre 8, 2025, [https://www.slideshare.net/slideshow/startup-board-deck-templates-20-nextview/62816645](https://www.slideshare.net/slideshow/startup-board-deck-templates-20-nextview/62816645)