document.addEventListener("DOMContentLoaded", () => {
    
    let editingBudgetId = null;

    /*-----------------------------------------------------
        DOM ELEMENTS
    -----------------------------------------------------*/
    const form = document.querySelector(".budget-form");
    const modalFormHeading = document.querySelector(".budget-form-heading");
    const modalFormSubHeading = document.querySelector(".budget-form-subheading");
    const budgetBtn = document.getElementById("add-budget-btn");
    const loader = document.getElementById("loader");
    const budgetBtnText = document.getElementById("budget-btn-text");
    const budgetModal = document.getElementById("budget-modal-overlay");
    const msgDisplay = document.querySelector(".message-display");


    document.addEventListener("budget:edit", (event) => {

        const budget = event.detail.budget;
        openEditBudgetModal(budget);
    });


    /*-----------------------------------------------------
        HANDLING FORM SUBMISSION
    -----------------------------------------------------*/
    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        clearError();
        
        const budgetTitle = document.getElementById("budget-title-input").value.trim();
        
        const budgetCategorySelect = document.getElementById("budget-category-select").value;
        
        const budgetAmount = document.getElementById("budget-amount-input").value.trim();
        
        const budgetPeriodType = document.getElementById("budget-period-type-select").value;
        
        const budgetStartDate = document.getElementById("budget-start-date-input").value;
        
        const budgetEndDate = document.getElementById("budget-end-date-input").value;
        

        //------------- Required fields validation
        if (!budgetTitle || 
            !budgetCategorySelect || 
            !budgetAmount || 
            !budgetPeriodType || 
            !budgetStartDate || 
            !budgetEndDate
        ) {
            showError("Please fill out all required fields.");

            setTimeout(clearError, 3000);
            
            return;
        }

        
        //-------- Preparing budget payload
        const budgetData = {

            title: budgetTitle,
            category_id: budgetCategorySelect,
            budget_amount: budgetAmount,
            period_type: budgetPeriodType,
            start_date: budgetStartDate,
            end_date: budgetEndDate,
        };
        
        
        //-------- Loading state
        setLoadingState(true);
        
        
        try {

            let response;

            if (editingBudgetId) {

                response = await apiPatch(
                    `${form.getAttribute("action")}/${editingBudgetId}/`,
                    budgetData
                );

            } else {

                response = await apiPost(
                    form.getAttribute("action"),
                    budgetData
                );
            }
            
            
            //-------- Reset form fields
            resetBudgetModal();
            

            //-------- Close modal
            budgetModal.style.display = "none";
            
            document.body.classList.remove("modal-open");
            

            //-------- Reload budgets
            window.loadBudgets();


            document.dispatchEvent(
                new CustomEvent("budget:saved", {
                    detail: {
                        budget: response.data
                    }
                })
            );


            //-------- Display success message
            msgDisplay.textContent = response.message;

            msgDisplay.style.display = "flex";
            msgDisplay.classList.add("success");

            setTimeout(clearError, 3000);
            
        } catch (error) {
            
            showError(error.message);

            setTimeout(clearError, 5000);

        } finally {

            setLoadingState(false);
        }
        
    });


    /*-----------------------------------------------------
            HELPER METHODS
    -----------------------------------------------------*/

    //------------------ Form editing mode
    function openEditBudgetModal(budget) {

        // Update form element texts
        editingBudgetId = budget.id;

        modalFormHeading.textContent = "Edit Budget";

        modalFormSubHeading.textContent =
            "Update your budget details to keep track of your spending limits.";
        
        budgetBtnText.textContent = "Save Changes";

        
        // Populate budget fields
        document.getElementById("budget-title-input").value = budget.title;
        
        document.getElementById("budget-category-select").value = budget.category;
        
        document.getElementById("budget-amount-input").value = budget.budget_amount;
        
        document.getElementById("budget-period-type-select").value = budget.period_type;
        
        document.getElementById("budget-start-date-input").value = budget.start_date;
        
        document.getElementById("budget-end-date-input").value = budget.end_date;


        // Open modal
        budgetModal.style.display = "flex";

        document.body.classList.add("modal-open");

    }


    //------------------ Form Reset Handler
    function resetBudgetModal() {

        editingBudgetId = null;

        form.reset();

        modalFormHeading.textContent = "Add Budget";

        modalFormSubHeading.textContent =
            "Set spending limits, monitor your expenses and stay on track with your financial goals.";
        
        budgetBtnText.textContent = "Create Budget";

        clearError();
    }

    window.resetBudgetModal = resetBudgetModal;


    //------------------- Error display handler
    function showError(message) {

        msgDisplay.textContent = message;
        
        msgDisplay.style.display = "flex";
        
        msgDisplay.classList.remove("success");
        
        msgDisplay.classList.add("error");
    }


    //------------------- Error removal handler
    function clearError() {
        
        msgDisplay.textContent = "";
        
        msgDisplay.style.display = "none";
        
        msgDisplay.classList.remove("error");
    }


    //------------------- Loading state handler
    function setLoadingState(isLoading) {
        
        budgetBtn.disabled = isLoading;

        if (isLoading) {

            // Add loading animation - no text
            loader.style.display = "block";

            budgetBtnText.textContent = "";
            
        } else {
            
            loader.style.display = "none";

            budgetBtnText.textContent = editingBudgetId
                ? "Save Changes"
                : "Create Budget";
        }
    }

});