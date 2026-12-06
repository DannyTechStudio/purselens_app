import { apiGet } from "../api/apiClient.js";



/*-------------------------------------------------------
        DOM ELEMENTS
-------------------------------------------------------*/
const msgDisplay = document.querySelector(".message-display");
const budgetCatSelect = document.getElementById("budget-cat-select");
const budgetCategorySelect = document.getElementById("budget-category-select");



/*-------------------------------------------------------
        EXPENSE TYPE CATEGORY API CALL
-------------------------------------------------------*/
export async function fetchExpenseCategories() {
    try {
        const response = await apiGet('/categories/?type=expense');
    
        return response.data.results;

    } catch (e) {
        
        msgDisplay.textContent = e.message;
        msgDisplay.classList.add("error");
        msgDisplay.style.display = "flex";

        setTimeout(() => {

          msgDisplay.textContent = "";
          msgDisplay.classList.remove("error");
            msgDisplay.style.display = "none";
            
        }, 3000);
    }
}



/*---------------------------------------------------
        RENDER EXPENSE TYPE CATEGORIES FOR BUDGET
---------------------------------------------------*/
export function renderBudgetsCategoryData(categories, selectElement) {
    if (!selectElement) return;

    selectElement.innerHTML = `
        <option value="" selected disabled>Select a category</option>
    `;

    if (!categories || categories.length === 0) {

        selectElement.innerHTML = `
            <option value="" selected disabled>Select a category</option>
            <option value="">No categories available.</option>
        `;

        return;
    }

    categories.forEach((category) => {
        const selectOption = document.createElement('option');
        
        selectOption.value = category.id;
        selectOption.textContent = category.name;
        
        selectElement.append(
            selectOption,
        );
    });
}




/*-------------------------------------------------------
        IMPLEMENT FUNCTIONALITY ON PAGE LOAD
-------------------------------------------------------*/
document.addEventListener("DOMContentLoaded", async() => {

    const categories = await fetchExpenseCategories();

    renderBudgetsCategoryData(categories, budgetCategorySelect);
    
    renderBudgetsCategoryData(categories, budgetCatSelect);

});

