import { loadFinancialInsights } from "../pages/insights.js";


/*-------------------------------------------------------
        CAPTURE DOM ELEMENTS
-------------------------------------------------------*/
const allInsightCount = document.getElementById("all-insight-count");

const infoCount = document.getElementById("info-count");

const successCount = document.getElementById("success-count");

const warningCount = document.getElementById("warning-count");

const criticalCount = document.getElementById("critical-count");

const insightWrapper = document.querySelector(".insight-wrapper");

const insightEmptyState = document.querySelector(".empty-insight-state");

const insightFilterBtns = document.querySelectorAll(
  ".insight-metrics-filter-btn",
);



/*-------------------------------------------------------
        POPULATE INSIGHT FILTERING ELEMENTS
-------------------------------------------------------*/
function populateFilteringElement(insights) {

    let i_count = 0;
    let s_count = 0;
    let w_count = 0;
    let c_count = 0;

    allInsightCount.textContent = `(${insights.length})`;

    insights.forEach((insight) => {
        if (insight.type === "info") {
            i_count++;
        }

        if (insight.type === "success") {
            s_count++;
        }

        if (insight.type === "warning") {
            w_count++;
        }

        if (insight.type === "warning") {
            c_count++;
        }
    });

    
    infoCount.textContent = `(${i_count})`;
    
    successCount.textContent = `(${s_count})`;
    
    warningCount.textContent = `(${w_count})`;
    
    criticalCount.textContent = `(${c_count})`;

}


/*-------------------------------------------------------
        INSIGHT CARD FILTERING FUNCTIONALITY
-------------------------------------------------------*/
insightFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        insightFilterBtns.forEach(b => b.classList.remove('in-use'));

        btn.classList.add('in-use');

        const filter = btn.dataset.filter;

        // Get the currently available insight cards
        const insightCards = document.querySelectorAll(".insight-card");

        let visibleCards = 0;

        insightCards.forEach(card => {
            const match = filter === 'all' || card.dataset.category === filter;

            if (match) {
                visibleCards++;

                card.classList.remove('hidden');

                setTimeout(() => {
                    card.style.display = 'flex';
                }, 100);

            } else {
                card.classList.add('hidden');

                setTimeout(() => {
                    if (card.classList.contains('hidden')) {
                        card.style.display = 'none';
                    }
                }, 100);

            }
        });

        // Handle empty state
        if (visibleCards === 0) {

            insightWrapper.style.display = 'none';
            
            insightEmptyState.classList.remove('hidden');

        } else {

            insightWrapper.style.display = 'grid';
            
            insightEmptyState.classList.add('hidden');

        }
    });
});


/*-------------------------------------------------------
        IMPLEMENT FUNCTIONALITY ON PAGE LOAD
-------------------------------------------------------*/
document.addEventListener("DOMContentLoaded", async () => {

    const insights = await loadFinancialInsights('/insights/');

    populateFilteringElement(insights);
});



