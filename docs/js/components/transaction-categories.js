/*-------------------------------------------------------
        GLOBAL IMPORTS
-------------------------------------------------------*/
import { apiGet } from "../api/apiClient.js";


/*-------------------------------------------------------
        DOM ELEMENTS
-------------------------------------------------------*/
const msgDisplay = document.querySelector('.message-display');
const transCatFilterSelect = document.getElementById("category-filter-select");
const transactionCatSelect = document.getElementById("transaction-cat-select");



/*-------------------------------------------------------
        FETCH CATEGORIES FOR  TRANSACTION CREATION
-------------------------------------------------------*/
export async function fetchTransCategories() {
    try {
        const response = await apiGet('/categories/');
        
        return response.data.results;
        
    } catch (e) {
        console.error(e.message);
        
        msgDisplay.textContent = e.message;
        msgDisplay.classList.add('error');
        msgDisplay.style.display = "flex";
        
        setTimeout(() => {

            msgDisplay.textContent = "";
            msgDisplay.classList.remove('error');
            msgDisplay.style.display = "none";

        }, 3000);
    }
}



/*-------------------------------------------------------
        RENDER TRANSACTION CATEGORIES
-------------------------------------------------------*/
export function renderTransCategoryData(categories, selectElement) {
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

    categories.forEach(category => {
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
    
    const categories = await fetchTransCategories();
    
    renderTransCategoryData(categories, transCatFilterSelect);
    
    renderTransCategoryData(categories, transactionCatSelect);
    
});

