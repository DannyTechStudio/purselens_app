import { API_BASE_URL, apiGet } from "../api/apiClient.js";


document.addEventListener('DOMContentLoaded', () => {
    const budgetMap = new Map();

    const msgDisplay = document.querySelector('.message-display');
    
    const budgetTableBody = document.querySelector('.table-body');

    const transPaginationStartCount = document.getElementById("start-count");
    const transPaginationStopCount = document.getElementById("stop-count");
    const transPaginationTotalCount = document.getElementById("total-count");

    const prevPaginationBtn = document.getElementById("prev-paginate-btn");
    const nextPaginationBtn = document.getElementById("next-paginate-btn");


    /*-------------------------------------------------------
            TRACk PAGINATION STATE
    -------------------------------------------------------*/
    const paginationState = {
        currentPage: 1,
        pagesize: 10,
        totalCount: 0,
        nextUrl: null,
        previousUrl: null,
    };


    /*-------------------------------------------------------
            UPDATE PAGINATION UI
    -------------------------------------------------------*/
    function updatePaginationUI() {
        const {
            currentPage,
            pagesize,
            totalCount,
            nextUrl,
            previousUrl
        } = paginationState;

        const startIndex = totalCount === 0 ? 0 : (currentPage - 1) * pagesize + 1;
        const endIndex = Math.min(currentPage * pagesize, totalCount);

        transPaginationStartCount.textContent = startIndex;
        transPaginationStopCount.textContent = endIndex;
        transPaginationTotalCount.textContent = totalCount;

        prevPaginationBtn.disabled = !previousUrl;
        nextPaginationBtn.disabled = !nextUrl
    }

    
    /*------------------------------------------------------
           RENDER BUDGETS DATA
    ------------------------------------------------------*/
    function renderBudgetData(data) {
        const budgets = data;

        budgetTableBody.innerHTML = '';
        
        budgetMap.clear();

        if (!budgets || budgets.length === 0) {
            budgetTableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <p id="budget-table-msg-display">
                            There are currently no budgets to display.<br>
                            Create a new budget to begin monitoring your spending across categories.
                        </p>
                    </td>
                </tr> `;
            
            return;
        }

        budgets.forEach(budget => {
            budgetMap.set(budget.id, budget);

            const budgetRow = document.createElement('tr');
            
            const budgetTitle = document.createElement('td');
            
            const budgetCategory = document.createElement('td');
            
            const budgetAmount = document.createElement('td');
            
            const budgetPeriodType = document.createElement('td');
            
            const budgetStartDate = document.createElement('td');
            
            const budgetEndDate = document.createElement('td');
            
            const budgetActions = document.createElement('td');

            const editBudgetBtn = document.createElement('button');
            editBudgetBtn.dataset.budgetId = budget.id;
            
            const deleteBudgetBtn = document.createElement('button');
            deleteBudgetBtn.dataset.budgetId = budget.id;

            // Populate budget details
            budgetRow.dataset.budgetId = budget.id;

            budgetTitle.textContent = budget.title;
            
            budgetCategory.textContent = budget.category_name;
            
            budgetAmount.textContent = `$${budget.budget_amount}`;
            
            budgetPeriodType.textContent = budget.period_type;
            
            budgetStartDate.textContent = budget.start_date;
            
            budgetEndDate.textContent = budget.end_date;

            
            // Assign CSS classes
            budgetRow.classList.add('budget-row');
            
            budgetTitle.classList.add('title-cell');
            
            budgetCategory.classList.add('category-cell');
            
            budgetAmount.classList.add('amount-cell');
            
            budgetPeriodType.classList.add('period-type-cell');
            
            budgetStartDate.classList.add('start-date-cell');
            
            budgetEndDate.classList.add('end-date-cell');
            
            budgetActions.classList.add('actions-cell');

            editBudgetBtn.title = 'Edit Budget';
            editBudgetBtn.classList.add('btn-icon', 'budget-edit-btn');
            editBudgetBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                    <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                    <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z" />
                </svg>
            `;

            deleteBudgetBtn.title = 'Delete Budget';
            deleteBudgetBtn.classList.add('btn-icon', 'budget-delete-btn');
            deleteBudgetBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash3" viewBox="0 0 16 16">
                    <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
                </svg>
            `;

            // Append children to their respective parents
            budgetActions.append(
                editBudgetBtn,
                deleteBudgetBtn
            );

            budgetRow.append(
                budgetTitle, 
                budgetCategory, 
                budgetAmount,
                budgetPeriodType,
                budgetStartDate,
                budgetEndDate,
                budgetActions,
            );

            budgetTableBody.appendChild(budgetRow);

        });
    }



    /*-------------------------------------------------------
            EVENT DELEGATION
    -------------------------------------------------------*/
    budgetTableBody.addEventListener("click", (event) => {

        const editBtn = event.target.closest(".budget-edit-btn");
        console.log(editBtn.dataset.budgetId);

        if (!editBtn) return;

        const budgetId = editBtn.dataset.budgetId;

        const budget = budgetMap.get(budgetId);

        if (!budget) {

            msgDisplay.textContent = "Couldn't initiate operation. Budget not found.";

            msgDisplay.classList.add("error");

            msgDisplay.style.display = "flex";

            setInterval(() => {
              msgDisplay.textContent = "";

              msgDisplay.classList.remove("error");

              msgDisplay.style.display = "none";
            }, 3000);

            return;
        }


        document.dispatchEvent(

            new CustomEvent("budget:edit", {

                detail: { budget }
            })
        );

    });


    loadBudgets();
    
    
    /*-------------------------------------------------------
            BUDGET API CALL
    -------------------------------------------------------*/
    async function loadBudgets(url = '/budgets/') {
        try {

            const response = await apiGet(url);

            paginationState.totalCount = response.data.count;
            paginationState.nextUrl = response.data.next;
            paginationState.previousUrl = response.data.previous;

            const requestedUrl = new URL(url, API_BASE_URL);

            paginationState.currentPage = Number(
                requestedUrl.searchParams.get("page") || 1
            );

            renderBudgetData(response.data.results);

            updatePaginationUI();

            // Update pagination buttons state
            prevPaginationBtn.disabled = paginationState.previousUrl === null;
            prevPaginationBtn.style.cursor = prevPaginationBtn.disabled
                ? "not-allowed"
                : "pointer";

            nextPaginationBtn.disabled = paginationState.nextUrl === null;
            nextPaginationBtn.style.cursor = nextPaginationBtn.disabled
                ? "not-allowed"
                : "pointer";

            // Display success message with timeout
            msgDisplay.textContent = response.message;
            msgDisplay.classList.add('success');
            msgDisplay.style.display = "flex";
            
            setTimeout(() => {
                msgDisplay.textContent = "";
                msgDisplay.classList.remove('success');
                msgDisplay.style.display = "none";
            }, 3000);

        } catch (error) {
            console.error("Budget error:", error);

            budgetTableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <p id="budget-table-msg-display">Oops! ${error.message}</p>
                    </td>
                </tr>`;
            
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

    loadBudgets();

    window.loadBudgets = loadBudgets;


    /*-------------------------------------------------------
            PAGINATION BUTTONS FUNCTIONALITIES
    -------------------------------------------------------*/
    nextPaginationBtn.addEventListener("click", () => {

        if (paginationState.nextUrl) {
            loadBudgets(paginationState.nextUrl);
        }
    });
    
    
    prevPaginationBtn.addEventListener("click", () => {

        if (paginationState.previousUrl) {
            loadBudgets(paginationState.previousUrl);
        }
    });

});
