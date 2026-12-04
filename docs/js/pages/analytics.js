/*-------------------------------------------------------------
        GLOBAL IMPORT
--------------------------------------------------------------*/
import { apiGet } from "../api/apiClient.js";
import { loadFinancialInsights } from "./insights.js";


const msgDisplay = document.querySelector(".message-display");

const cashflowPrevArrow = document.getElementById("left-arrow");

const monthDisplay = document.getElementById("month-display");

const cashflowNextArrow = document.getElementById("right-arrow");

const inflowValue = document.getElementById("inflow");

const outflowValue = document.getElementById("outflow");

const netflowValue = document.getElementById("netflow");

const inflowPercentChangeVal = document.getElementById
    ("inflow-percent-change-val");

const outflowPercentChangeVal = document.getElementById
    ("outflow-percent-change-val");

const netflowPercentChangeVal = document.getElementById
    ("netflow-percent-change-val");


/*-------------------------------------------------------------
        Update Navigation buttons Style
--------------------------------------------------------------*/
function updateButtonState(button) {
    
    button.classList.toggle("not-disabled", !button.disabled);
    
    button.classList.toggle("disabled", button.disabled);
}


/*-------------------------------------------------------------
        Calculate Percentage & Render Indicator Elements
--------------------------------------------------------------*/
function renderChangeIndicator(element, currentValue, previousValue) {
    
    // Remove previous styling
    element.classList.remove("increase", "decrease", "balanced");

    // Handle previous month having zero value
    if (previousValue === 0) {

        if (currentValue === 0) {

            element.textContent = "0.0% balanced";
            
            element.classList.add("balanced");

        } else {

            element.textContent = "No previous data";

        }

        return;
    }

    const difference = currentValue - previousValue;

    const percentage = (difference / Math.abs(previousValue)) * 100;

    // Determine direction
    if (percentage > 0) {
        
        element.textContent = `${Math.abs(percentage).toFixed(1)}% increase`;
        
        element.classList.add("increase");

    } else if (percentage < 0) {

        element.textContent = `${Math.abs(percentage).toFixed(1)}% decrease`;
        
        element.classList.add("decrease");

    } else {
        
        element.textContent = "0.0% balanced";
        
        element.classList.add("balanced");
    }
}


/*-------------------------------------------------------------
        Update Cashflow Display Elements
--------------------------------------------------------------*/
function renderCashflowChanges(data, currentIndex) {
    const prevIndex = currentIndex - 1;

    const indicators = [
        
        inflowPercentChangeVal,
        
        outflowPercentChangeVal,
        
        netflowPercentChangeVal
    ];

    // No previous month available
    if (prevIndex < 0) {
        
        indicators.forEach(indicator => {
            
            indicator.style.display = "none";

        });

        return;
    }

    // Show indicators
    indicators.forEach(indicator => {
        
        indicator.style.display = "block";

    });

    const previous = data[prevIndex];

    const current = data[currentIndex];

    renderChangeIndicator(
        
        inflowPercentChangeVal,
        
        Number(current.inflow),
        
        Number(previous.inflow),
    );

    renderChangeIndicator(
        
        outflowPercentChangeVal,
        
        Number(current.outflow),
        
        Number(previous.outflow),
    );

    renderChangeIndicator(
        
        netflowPercentChangeVal,
        
        Number(current.net_flow),
        
        Number(previous.net_flow),
    );
}


/*-------------------------------------------------------------
        Render Cashflow Data
--------------------------------------------------------------*/
function renderCashflowData(data, index) {
    
    const date = new Date();
    
    const currentMonth = date.toLocaleString("en-US", { month: "long" });

    if (!data || data.length === 0) {

        monthDisplay.textContent = currentMonth;
        
        inflowValue.textContent = '$0.00';
        
        outflowValue.textContent = '$0.00';
        
        netflowValue.textContent = '$0.00';

        cashflowNextArrow.disabled = true;
        cashflowNextArrow.classList.add("disabled");
        
        cashflowPrevArrow.disabled = true;
        cashflowPrevArrow.classList.add("disabled");

    } else {

        const currentData = data[index];
        
        monthDisplay.textContent = `${currentData.month}, ${currentData.year}`;
        
        monthDisplay.textContent = `${currentData.month}, ${currentData.year}`;

        inflowValue.textContent = `$${currentData.inflow}` || '$0.00';
        
        outflowValue.textContent = `$${currentData.outflow}` || '$0.00';
        
        netflowValue.textContent = `$${currentData.net_flow}` || '$0.00';
        
        // Update previous button state
        cashflowPrevArrow.disabled = index === 0;
        updateButtonState(cashflowPrevArrow);
        
        // Update next button state
        cashflowNextArrow.disabled = index === data.length - 1;
        updateButtonState(cashflowNextArrow);
        
    }
}


/*-------------------------------------------------------------
        Handle Cashflow Arror Buttons Functionalities
--------------------------------------------------------------*/
function navigateCashflow(data, dataIndex) {

    const cashflowData = data;

    let currentIndex = dataIndex;

    cashflowPrevArrow.addEventListener("click", () => {
        
        if (currentIndex > 0) {
            
            currentIndex -= 1;

            renderCashflowData(cashflowData, currentIndex);
            
            renderCashflowChanges(cashflowData, currentIndex);
        }
    });

    cashflowNextArrow.addEventListener("click", () => {
        
        if (currentIndex < cashflowData.length - 1) {
            
            currentIndex += 1;

            renderCashflowData(cashflowData, currentIndex);
            
            renderCashflowChanges(cashflowData, currentIndex);
        }
    });

}


/*-------------------------------------------------------------
        Cashflow API call
--------------------------------------------------------------*/
async function loadCashflowData(url) {
    
    try {
        
        const response = await apiGet(url);

        msgDisplay.textContent = response.message;
        msgDisplay.style.display = "flex";
        msgDisplay.classList.add("success");
        
        setTimeout(() => {
            
            msgDisplay.textContent = "";
            msgDisplay.style.display = "none";
            msgDisplay.classList.remove("success");
            
        }, 3000);

        return response.data;
        
    } catch (error) {
        
        msgDisplay.textContent = error.message;
        msgDisplay.style.display = "flex";
        msgDisplay.classList.add("error");

        setTimeout(() => {
            
            msgDisplay.textContent = "";
            msgDisplay.style.display = "none";
            msgDisplay.classList.remove("error");

        }, 3000);
    }
}


/*-------------------------------------------------------------
        Instantiate Functionality on Page load
--------------------------------------------------------------*/
document.addEventListener("DOMContentLoaded", async () => {

    const cashflowData = await loadCashflowData('/cashflow/');

    let dataIndex = cashflowData.length - 1;

    renderCashflowData(cashflowData, dataIndex);

    renderCashflowChanges(cashflowData, dataIndex);

    navigateCashflow(cashflowData, dataIndex);

});

