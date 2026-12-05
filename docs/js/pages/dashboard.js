/*-------------------------------------------------------
        GLOBAL IMPORTS
--------------------------------------------------------*/
import { apiGet, } from "../api/apiClient.js";

import { fetchTransCategories, renderTransCategoryData, }
    from "../components/transaction-categories.js";

import { fetchExpenseCategories, renderBudgetsCategoryData, }
    from "../components/budget-categories.js";



/*-------------------------------------------------------
        CAPTURE DOM ELEMENTS
--------------------------------------------------------*/
const msgDisplay = document.querySelector(".message-display");

const greetingsOutput = document.getElementById("greeting-output");

const userNameDis = document.getElementById("user-first-name");

const ttlIncomeVal = document.getElementById("total-income-value");

const ttlExpenseVal = document.getElementById("total-expenses-value");

const balanceVal = document.getElementById("balance-value");

const expensePercentVal = document.getElementById("expense-percent");

const remainPercentVal = document.getElementById("remaining-percent");

const dateDisplay = document.getElementById("date-display");

const budgetTtlVal = document.getElementById("total-budget-value");

const budgeTtlSpentVal = document.getElementById("total-spent-value");

const remainlVal = document.getElementById("remain-value");

const spentPercent = document.getElementById("spent-percent");

const RemainlPercent = document.getElementById("remain-percent");

const utilizationProg = document.getElementById("utilization-progress");

const ttlBudgetAmtSpent = document.getElementById("ttl-budget-amt-spent");

const ttlBudgetAmt = document.getElementById("ttl-budget-amt");

const budgetAmtRemain = document.getElementById("budget-amt-remain");

const budgetOnTrack = document.getElementById("budget-on-track");

const budgetAtTrack = document.getElementById("budget-at-risk");

const budgetExceeded = document.getElementById("budget-exceeded");

const transactionTableBody = document.querySelector(".table-body");

const transactionCatSelect = document.getElementById("transaction-cat-select");

const budgetCategorySelect = document.getElementById("budget-category-select");

const insightWrapper = document.getElementById("insight-wrapper");


/*-----------------------------------------------
    SUPPORTING METHODS/FUNCTIONS
-----------------------------------------------*/

//---------------- Render Greetings
function getGreeting() {
    const currentHour = new Date().getHours();

    if (currentHour < 12) {

        greetingsOutput.textContent = 'Good Morning';

    } else if (12 < currentHour < 18) {

        greetingsOutput.textContent = 'Good Afternoon';

    } else {
        greetingsOutput.textContent = 'Good Evening';
    }
}



//---------------- User Info Render
function renderUserFirstName(data) {

    const userInfo = data.user;

    userNameDis.textContent = userInfo.first_name;

}


//---------------- Render Financial Summary
function renderFinancialSummary(data) {
    const financial_overview = data.financial_overview;
    
    ttlIncomeVal.textContent = `$${financial_overview.total_income}`;
    
    ttlExpenseVal.textContent = `$${financial_overview.total_expense}`;
    
    balanceVal.textContent = `$${financial_overview.balance}`;
    
    const overviewTotalExpense = Number(financial_overview.total_expense) || 0;
    
    const overviewTotalIncome = Number(financial_overview.total_income) || 0;
    
    const overviewTtlExpPercent = overviewTotalIncome > 0
        ? (overviewTotalExpense / overviewTotalIncome) * 100
        : 0;
        
    expensePercentVal.textContent = overviewTotalIncome > 0
        ? `${overviewTtlExpPercent.toFixed(1)}% of the total income`
        : "No income recorded yet";
    
    remainPercentVal.textContent = overviewTotalExpense > 0
        ? `${(100 - overviewTtlExpPercent).toFixed(1)}% remaining`
        : "Not available yet";
    
    return;
}



//---------------- Render Budget Overview
function renderBudgetOverview(data) {
    const budgetOverview = data.budgets_overview;
    
    const totalBudget = Number(budgetOverview.total_budget_amount);
    
    const totalSpent = Number(budgetOverview.total_spent);
    
    const totalRemaining = Number(budgetOverview.total_remaining);
    
    dateDisplay.textContent = budgetOverview.period.label;
    
    budgetTtlVal.textContent = `$${totalBudget.toFixed(2)}`;
    
    budgeTtlSpentVal.textContent = `$${totalSpent.toFixed(2)}`;
    
    remainlVal.textContent = `$${budgetOverview.total_remaining}`;
    
    // Calculate Percentage
    let spentPercentValue = 0;
    
    let remainingPercentValue = 0;
    
    if (totalBudget > 0) {

        spentPercentValue = (totalSpent / totalBudget) * 100;
        remainingPercentValue = (totalRemaining / totalBudget) * 100;
    }
    
    spentPercent.textContent = `${spentPercentValue.toFixed(1)}% of total budget`;
    
    RemainlPercent.textContent = `${remainingPercentValue.toFixed(1)}% available`;
    
    // Progress Bar
    utilizationProg.value = totalSpent;
    utilizationProg.max = totalBudget;
    

    // Budgets Amounts
    ttlBudgetAmtSpent.textContent = `$${totalSpent.toFixed(2)}`;
    ttlBudgetAmt.textContent = `$${totalBudget.toFixed(2)}`;
    budgetAmtRemain.textContent = `$${totalRemaining.toFixed(2)}`;
    

    // Budgets Status Counts
    budgetOnTrack.textContent = budgetOverview.budgets_on_track;
    budgetAtTrack.textContent = budgetOverview.budgets_at_risk;
    budgetExceeded.textContent = budgetOverview.budgets_exceeded;
}



//---------------- Render Top Categories
function renderTopCategories(data) {
    const topCategories = data.top_categories;
    
    const categoryRankWrapper = document.querySelector('.category-rank-wrapper');
    
    categoryRankWrapper.innerHTML = '';
    
    if (!topCategories || topCategories.length === 0) {
        categoryRankWrapper.innerHTML = `
            <p class="top-cat-empty-state">No expense category available</p>
        `;
        return;
    }

    topCategories.forEach(category => {
        
        const categoryRankCard = document.createElement('div');
        categoryRankCard.dataset.categoryId = category.category_id;
        
        const rankCardHeadingWrapper = document.createElement('div');
        const rankCardTitle = document.createElement('span');
        const titleCardVal = document.createElement('span');
        const rankCardBottomWrapper = document.createElement('div');
        const rankCardBottomTitle = document.createElement('span');
        const rankCardBottomTitleVal = document.createElement('span');
        
        categoryRankCard.classList.add('category-rank-card');
        
        rankCardHeadingWrapper.classList.add('rank-card-heading-wrapper');
        
        rankCardTitle.classList.add('rank-card-title');
        rankCardTitle.textContent = category.category_name;
        
        titleCardVal.classList.add('title-card-val');
        titleCardVal.textContent = `$${Number(category.total_spent).toFixed(2)}`;
        
        rankCardBottomWrapper.classList.add('rank-card-bottom-wrapper');
        rankCardBottomTitle.classList.add('rank-card-bot-title');
        rankCardBottomTitle.textContent =
            `${category.transaction_count} transaction${category.transaction_count === 1 ? '' : 's'}`;
        
        rankCardBottomTitleVal.classList.add('rank-card-bot-title-val');
        rankCardBottomTitleVal.textContent =
            `${Math.floor(category.transaction_percentage)}%`;
        
        rankCardHeadingWrapper.append(
            rankCardTitle, 
            titleCardVal
        );

        rankCardBottomWrapper.append(
            rankCardBottomTitle, 
            rankCardBottomTitleVal
        );

        categoryRankCard.append(
            rankCardHeadingWrapper, 
            rankCardBottomWrapper
        );

        categoryRankWrapper.appendChild(categoryRankCard);
    });
}



//---------------- Render Recent Transactions
function renderRecentTransactions(data) {
    const recentTransactions = data.recent_transactions;
    
    transactionTableBody.innerHTMl = '';

    if (!recentTransactions || recentTransactions.length === 0) {
        transactionTableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    <p class="empty-transaction-state">No transactions available.</p>
                </td>
            </tr>`;
        return;
    }

    recentTransactions.forEach(transaction => {
        
        const transactionRow = document.createElement('tr');
        
        const transactionType = document.createElement('td');
        
        const transactionTypeVal = document.createElement('span');
        
        const transactionDes = document.createElement('td');
        
        const transactionTitle = document.createElement('td');
        
        const transactionCategory = document.createElement('td');
        
        const transactionDate = document.createElement('td');
        
        const transactionAmt = document.createElement('td');
        
        const transactionActions = document.createElement('td');
        
        const editTransBtn = document.createElement('button');
        
        const deleteTransBtn = document.createElement('button');
        
        transactionTypeVal.textContent = `● ${transaction.type}`;
        
        transactionTitle.textContent = transaction.title;
        
        transactionDes.textContent = transaction.description;
        
        transactionCategory.textContent = transaction.category_name;
        
        transactionDate.textContent = transaction.transaction_date;
        
        transactionAmt.textContent = `$${transaction.amount}`;
        

        
        transactionTypeVal.classList.add('transaction-type');
        
        if (transactionTypeVal.textContent === '● transfer') {
            transactionTypeVal.classList.add('transfer');
        }
        
        if (transactionTypeVal.textContent === '● income') {
            transactionTypeVal.classList.add('income');
        }

        if (transactionTypeVal.textContent === '● expense') {
            transactionTypeVal.classList.add('expense');
        }
        
        
        transactionRow.classList.add('transaction-row');
        
        transactionType.classList.add('type-cell');
        transactionType.appendChild(transactionTypeVal);
        
        transactionTitle.classList.add('title-cell');
        
        transactionDes.classList.add('description-cell');
        
        transactionCategory.classList.add('category-cell');
        
        transactionDate.classList.add('date-cell');
        
        transactionAmt.classList.add('amount-cell');
        
        transactionActions.classList.add('actions-cell');
        
        
        editTransBtn.title = 'Edit transaction';
        editTransBtn.classList.add('btn-icon');
        editTransBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z" />
            </svg>
        `;
        

        deleteTransBtn.title = 'Delete transaction';
        deleteTransBtn.classList.add('btn-icon');
        deleteTransBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-trash3" viewBox="0 0 16 16">
                <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
            </svg>
        `;


        transactionActions.append(
            editTransBtn, 
            deleteTransBtn
        );

        
        transactionRow.append(
            transactionType,
            transactionTitle,
            transactionDes,
            transactionCategory,
            transactionDate,
            transactionAmt,
            transactionActions,
        );

        transactionTableBody.appendChild(transactionRow);
        
    });
}


//---------------- Render Financial Insights
function renderFinancialInsights(data) {
    const insights = data;

    insightWrapper.innerHTML = "";

    if (!insights || insights.length === 0) {
        insightWrapper.innerHTML = `
            <p>
                No insights yet.<br> Start tracking your spending to see trends.
            </p>
        `;
        return;
    }

    insights.forEach(insight => {
        const insightCard = document.createElement('div');
        
        const insightTypeWrap = document.createElement('div');
        
        const insightTitle = document.createElement('h2');

        const insightMsg = document.createElement('p');

        insightCard.classList.add("insight-card");
        
        insightCard.dataset.category = insight.type
        
        insightTypeWrap.classList.add("insight-type-wrap");
        
        insightTitle.classList.add("insight-heading");
        
        insightMsg.classList.add("insight-message");


        if (insight.type === "success") {

            insightTypeWrap.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check preview-icon">
                    <circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>
                </svg>
                <span style="font-weight: 600";>Success</span>
            `;

            insightCard.classList.add("success-type");
            
            insightTypeWrap.classList.add("success-type");
        }

        if (insight.type === "info") {

            insightTypeWrap.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bell preview-icon">
                    <path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>
                </svg>
                <span style="font-weight: 600";>Informational</span>
            `;
            
            insightCard.classList.add("info-type");
            
            insightTypeWrap.classList.add("info-type");
        }


        if (insight.type === "warning") {

            insightTypeWrap.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-triangle-exclamation-point preview-icon"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>
                    <path d="M12 9v4"/><path d="M12 17h.01"/>
                    </svg>
                <span style="font-weight: 600";>Warning</span>
            `;
            
            insightCard.classList.add("warning-type");
            
            insightTypeWrap.classList.add("warning-type");
        }


        if (insight.type === "critical") {
            
            insightTypeWrap.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-octagon-exclamation-point preview-icon"><path d="M12 16h.01"/><path d="M12 8v4"/>
                    <path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"/>
                </svg>
                <span style="font-weight: 600";>Critical</span>
            `;

            insightCard.classList.add("critical-type");
            
            insightTypeWrap.classList.add("critical-type");
        }

        insightTitle.textContent = insight.title;
        
        insightMsg.textContent = insight.message;

        insightCard.append(
            insightTypeWrap,
            insightTitle,
            insightMsg
        );

        insightWrapper.append(insightCard);

    });
}
 


//---------------- Mother Function Render Dashboard Data
function renderDashboardData(data) {
    
    getGreeting();
    
    renderUserFirstName(data);
    
    renderFinancialSummary(data);
    
    renderBudgetOverview(data);
    
    renderFinancialInsights(data.insights);
    
    renderTopCategories(data);
    
    renderRecentTransactions(data);
}



/*-------------------------------------------------------
        DASHBOARD API CALL
-------------------------------------------------------*/
async function loadDashboard() {
    try {
        
        const response = await apiGet('/dashboard/');
        
        msgDisplay.textContent = response.message;
        msgDisplay.classList.add('success');
        msgDisplay.style.display = "flex";
        
        setTimeout(() => {

            msgDisplay.textContent = "";
            msgDisplay.classList.remove('success');
            msgDisplay.style.display = "none";
            
        }, 3000);
        
        return response.data;

    } catch (error) {
        console.error(error.message);
        
        msgDisplay.textContent = error.message;
        msgDisplay.classList.add('error');
        msgDisplay.style.display = "flex";
        
        setTimeout(() => {

            msgDisplay.textContent = "";
            msgDisplay.classList.remove('error');
            msgDisplay.style.display = "none";

        }, 3000);
    }
}


/*----------------------------------------------------
        IMPLEMENT FUNCTIONLITY ON PAGE LOAD
----------------------------------------------------*/
document.addEventListener('DOMContentLoaded', async () => {

    const dashboardData = await loadDashboard();
    renderDashboardData(dashboardData);

    // Fetch & Render categories for transaction form select options
    const transCategories = await fetchTransCategories();
    renderTransCategoryData(transCategories, transactionCatSelect);
    
    
    // Fetch & Render categories (type='expense') for budget form select options
    const expenseTypeCategories = await fetchExpenseCategories();
    renderBudgetsCategoryData(expenseTypeCategories, budgetCategorySelect);

});    




