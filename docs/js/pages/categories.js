/*--------------------------------------------------------
        GLOBAL IMPORTS
-----------------------------------------------------------*/
import { API_BASE_URL, apiGet } from "../api/apiClient.js";

import { loadFinancialInsights, } from "../pages/insights.js";



/*--------------------------------------------------------
        DOM ELEMENTS LOADED
-----------------------------------------------------------*/
const messageDisplay = document.querySelector('.message-display');

const categoryCardContainer = document.getElementById('category-card-container');

const catPaginationStartCount = document.getElementById("start-count");

const catPaginationStopCount = document.getElementById("stop-count");

const catPaginationTotalCount = document.getElementById("total-count");

const prevPaginationBtn = document.getElementById("prev-paginate-btn");

const nextPaginationBtn = document.getElementById("next-paginate-btn");

const insightWrapper = document.querySelector(".insight-wrapper");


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

    catPaginationStartCount.textContent = startIndex;
    catPaginationStopCount.textContent = endIndex;
    catPaginationTotalCount.textContent = totalCount;

    prevPaginationBtn.disabled = !previousUrl;
    nextPaginationBtn.disabled = !nextUrl
    
}


//---------- Category Card Elements Creation
function createCategoryCard(category) {
    const categoryCard = document.createElement('div');
    
    const cardHeader = document.createElement('div');
    
    const categoryType = document.createElement('span');
    
    const actionMenu = document.createElement('div');
    
    const actionTrigger = document.createElement('button');
    
    const actionDropDown = document.createElement('ul');
    
    const categoryTitle = document.createElement('h3');
    
    const categoryDescription = document.createElement("p");
    
    // Populate Elements
    categoryType.textContent = `● ${category.type}`;
    
    categoryTitle.textContent = category.name;
    
    categoryDescription.textContent = category.short_description;

    // Add CSS Class Lists
    categoryCard.classList.add('category-card');
    
    cardHeader.classList.add('card-header');
    
    categoryType.classList.add('category-type');
    
    if (categoryType.textContent === '● transfer') {
        categoryType.classList.add('transfer');
    }
    
    if (categoryType.textContent === '● income') {
        categoryType.classList.add('income');
    }
    
    if (categoryType.textContent === '● expense') {
        categoryType.classList.add('expense');
    }
    
    actionMenu.classList.add('action-menu');
    
    actionTrigger.classList.add('action-trigger');
    actionTrigger.setAttribute('aria-expanded', 'false');
    actionTrigger.setAttribute('aria-haspopup', 'true');
    
    actionDropDown.classList.add('action-dropdown');
    actionDropDown.setAttribute('role', 'menu');

    categoryTitle.classList.add('category-title');
    categoryDescription.classList.add('category-desc');
    
    actionTrigger.innerHTML = `
        <span class="chevron">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-three-dots-vertical" viewBox="0 0 16 16">
                <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0"/>
            </svg>
        </span>
    `;

    actionDropDown.innerHTML = `
        <li>
            <button class="action-btn edit" role="menuitem" data-action="edit">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pen" viewBox="0 0 16 16">
                    <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
                </svg>
                <span>Edit Category</span>
            </button>
        </li>

        <li>
            <button class="action-btn delete" role="menuitem" data-action="delete">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash preview-icon">
                    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                <span>Delete Category</span>
            </button>
        </li>
    `;

    
    actionMenu.append(actionTrigger, actionDropDown);
    
    cardHeader.append(categoryType, actionMenu);
    
    categoryCard.append(
        cardHeader,
        categoryTitle,
        categoryDescription,
    );

    return { categoryCard, actionTrigger, actionDropDown };
}


//---------- Category Card Behavior
function bindCategoryCard({ actionTrigger, actionDropDown }, category, { onEdit, onDelete }) {

    actionTrigger.addEventListener('click', (e) => {
        e.stopPropagation();    // stops document listener from closing it immediately
        const isOpen = actionDropDown.classList.toggle('open');
        actionTrigger.setAttribute('aria-expanded', String(isOpen));
    });

    // Single listener on the dropdown for its buttons (event delegation)
    actionDropDown.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;       // click might have landed on the <ul> gap - not a button

        // Close dropdown before actions
        actionDropDown.classList.remove('open');
        actionTrigger.setAttribute('aria-expanded', 'false');

        if (btn.dataset.action === 'edit') onEdit(category);
        if (btn.dataset.action === 'delete') onDelete(category);
    });
}


//---------- Function Orchestrator
function buildCategoryCard(category, handlers) {
    const references = createCategoryCard(category);
    bindCategoryCard(references, category, handlers);

    return references.categoryCard
}


//---------- Card Render
function renderCategories(categories) {
    categoryCardContainer.innerHTML = '';

    if (!categories || categories.length === 0) {
        categoryCardContainer = `
            <p class="empty-category-state">No categories available.</p>
        `;

        return;
    }

    categories.forEach(category => {
        const card = buildCategoryCard(category, {
            onEdit: (cat) => openEditModal(cat),
            onDelete: (cat) => handleDeleteCategory(cat),
        });
        categoryCardContainer.appendChild(card);
    });
}


//------------- Edit Handler
function openEditModal(category) {
    const modal = document.getElementById('category-modal-overlay');
    const modalHeading = document.querySelector('modal-heading');
    const nameInput = document.getElementById('category-name-input');
    const typeSelect = document.getElementById('category-type-dropdown');

    // Populate the existing form with current values;
    nameInput.value = category.name;
    typeSelect.value = category.type;

    // Flag the modal as being in edit mode and remember which category is being edited - using their ID
    modal.dataset.mode   = 'edit';
    modal.dataset.editId = category.id;
    modalHeading.textContent  = 'Edit Category';

    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
}


//-------------- On modal closure or cancellation, reset it back to create mode
function resetCategoryModal() {
    const modal = document.getElementById('category-modal-overlay');
    const modalHeading = modal.querySelector('modal-heading');
    const form = modal.querySelector('.category-form');

    modal.dataset.mode   = 'create';
    modal.dataset.editId = '';
    modalHeading.textContent  = 'Add Category';
    form.reset();

    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
}


//------------- Form Submission
const categoryForm = document.querySelector('.category-form');

if (categoryForm) {
    categoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const modal = document.getElementById('category-modal-overlay');
        const isEdit = modal.dataset.mode === 'edit';
        const editId = modal.dataset.editId;

        const payload = {
            name: document.getElementById('category-name-input').value,
            type: document.getElementById('category-type-dropdown').value
        };

        try {

            if (isEdit) {
                response = await apiPatch(`/categories/${editId}`, payload);
            } else {
                response = await apiPost(`/categories/`, payload);
            }

            messageDisplay.textContent = response.message;
            messageDisplay.classList.add('success');
            messageDisplay.style.display = "flex";
            
            setTimeout(() => {
                messageDisplay.textContent = "";
                messageDisplay.classList.remove('success');
                messageDisplay.style.display = "none";
            }, 3000);

            resetCategoryModal();
            loadCategories();

        } catch (error) {
            console.error('Save failed', error.message);

            messageDisplay.textContent = response.message;
            messageDisplay.classList.add('error');
            messageDisplay.style.display = "flex";
            
            setTimeout(() => {
                messageDisplay.textContent = "";
                messageDisplay.classList.remove('error');
                messageDisplay.style.display = "none";
            }, 3000);
        }
    });
}


//-------- Category Deletion Handler
async function handleDeleteCategory(category) {
    const confirmed = confirm(`Delete "${category.name}"? This cannot be updone.`);
    if (!confirmed) return;

    try { 
        const response = await apiDelete(`/categories/${category.id}`);

        messageDisplay.textContent = response.message;
        messageDisplay.classList.add('success');
        messageDisplay.style.display = "flex";
        
        setTimeout(() => {
            messageDisplay.textContent = "";
            messageDisplay.classList.remove('success');
            messageDisplay.style.display = "none";
        }, 3000);

        loadCategories();  // re-fetch and re-render

    } catch (error) {
        console.error('Deletion failed', error.message);

        messageDisplay.textContent = response.message;
        messageDisplay.classList.add('error');
        messageDisplay.style.display = "flex";
        
        setTimeout(() => {
            messageDisplay.textContent = "";
            messageDisplay.classList.remove('error');
            messageDisplay.style.display = "none";
        }, 3000);
    }
}

//------------- OUTSIDE CLICK — document level, set up once 
document.addEventListener('click', () => {
    document.querySelectorAll('.action-dropdown.open').forEach(dropdown => {
        dropdown.classList.remove('open');
        dropdown.previousElementSibling.setAttribute('aria-expanded', 'false');
    });
});


export async function loadCategories(url) {
    try {
        const response = await apiGet(url);

        paginationState.totalCount = response.data.count;
        
        paginationState.nextUrl = response.data.next;
        
        paginationState.previousUrl = response.data.previous;

        const requestedUrl = new URL(url, API_BASE_URL);

        paginationState.currentPage = Number(
            requestedUrl.searchParams.get("page") || 1,
        );

        renderCategories(response.data.results);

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

        messageDisplay.textContent = response.message;
        messageDisplay.classList.add("success");
        messageDisplay.style.display = "flex";

        setTimeout(() => {
            messageDisplay.textContent = "";
            messageDisplay.classList.remove("success");
            messageDisplay.style.display = "none";
        }, 3000);
        
    } catch (error) {
        console.error("Categories error:", error);

        messageDisplay.textContent = error.message;
        messageDisplay.classList.add("error");
        messageDisplay.style.display = "flex";

        setTimeout(() => {
            messageDisplay.textContent = "";
            messageDisplay.classList.remove("error");
            messageDisplay.style.display = "none";
        }, 3000);
    }
}


/*-------------------------------------------------------
        PAGINATION BUTTONS FUNCTIONALITIES
-------------------------------------------------------*/
nextPaginationBtn.addEventListener("click", () => {

    if (paginationState.nextUrl) {
        loadCategories(paginationState.nextUrl);
    }
});


prevPaginationBtn.addEventListener("click", () => {
    
    if (paginationState.previousUrl) {
        loadCategories(paginationState.previousUrl);
    }
});


/*------------------------------------------------
        INSIGHTS RENDERING
------------------------------------------------*/
function renderInsights(data) {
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


document.addEventListener("DOMContentLoaded", async () => {

    loadCategories('/categories/');
    
    const insightData = await loadFinancialInsights("/insights/");

    renderInsights(insightData);

});

