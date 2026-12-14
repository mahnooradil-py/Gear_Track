
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';

let selectedEquipmentId = null;

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

function start() {
    renderEquipmentList();
    renderActiveLoans();
    loadCategories();

    const categoryFilter = document.getElementById('category-filter');

    categoryFilter.addEventListener('change', () => {
        renderEquipmentList();
    });

    const searchInput = document.getElementById('equipment-search');
    // Debounce search input to reduce unnecessary rendering.
    let searchTimeout;

    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderEquipmentList();
        }, 300);
    });

    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    document.getElementById('return-date').min = localDate;

    const container = document.getElementById('equipment-list');
    container.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-equipment-id]');

        if (!button) return;

        selectedEquipmentId = button.dataset.equipmentId;

        document.getElementById('checkout-form').reset();
        document.getElementById('checkout-modal').showModal();
    });

    const loansContainer = document.getElementById('active-loans-list');

    loansContainer.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-loan-id]');

        if (!button) return;

        button.disabled = true;
        try {
            await dataService.returnLoan(button.dataset.loanId);
            await renderEquipmentList();
            await renderActiveLoans();
        } catch (error) {
            console.error('Return failed:', error);
            alert('Return failed. Please try again.');
        } finally {
            button.disabled = false;
        }
    });

    /**
     * Render the equipment list into the page.
     * This loads all equipment items from localStorage via dataService,
     * then creates HTML cards for each item.
     */
    async function renderEquipmentList() {
        const container = document.getElementById('equipment-list');
        const items = await dataService.getEquipment();

        const selectCategory = document.getElementById('category-filter').value;
        const searchQuery = document.getElementById('equipment-search').value.toLowerCase();

        const filteredItems = items.filter(item =>
            (selectCategory === 'all' || item.category === selectCategory) &&
            (item.name.toLowerCase().includes(searchQuery) || item.id.toLowerCase().includes(searchQuery))
        );

        container.textContent = '';

        if (filteredItems.length === 0) {
            const message = document.createElement('li');
            message.textContent = 'No equipment matching your search';
            container.appendChild(message);
            return;
        }

        filteredItems.forEach(item => {
            const card = document.createElement('li');
            card.className = `equipment-card status-${item.status}`;

            const name = document.createElement('h3');
            name.textContent = item.name;
            card.appendChild(name);

            const badge = document.createElement('span');
            badge.className = 'badge';
            badge.textContent = item.category;
            card.appendChild(badge);

            const status = document.createElement('p');
            status.textContent = `Status: ${item.status}`;
            card.appendChild(status);

            if (item.status === 'available') {
                const button = document.createElement('button');
                button.className = 'btn';
                button.dataset.equipmentId = item.id;
                button.textContent = 'Checkout';
                card.appendChild(button);
            }
            container.appendChild(card);
        });

    }

    document.getElementById('cancel-checkout').addEventListener('click', () => {
        document.getElementById('checkout-modal').close();
    });

    document.getElementById('checkout-form').addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = event.submitter;
        submitButton.disabled = true;

        const borrowerName = document.getElementById('borrower-name').value;
        const borrowerEmail = document.getElementById('borrower-email').value;
        const dueDate = document.getElementById('return-date').value;

        try {
            await dataService.saveLoan({
                equipmentId: selectedEquipmentId,
                borrowerName,
                borrowerEmail,
                dueDate
            });

            document.getElementById('checkout-modal').close();

            await renderEquipmentList();

            await renderActiveLoans();

        } catch (error) {
            console.error('Checkout failed:', error);
            alert('Checkout failed. Please try again.');

        } finally {
            submitButton.disabled = false;
        }

    });

}

/**
 * Render the list of active loans into the page.
 * Look up the equipment name for each loan.
 * Highlight overdue loans and update the overdue summary.
 */
async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');
    const loans = await dataService.getLoans();
    const equipment = await dataService.getEquipment();
    const activeLoans = loans.filter(loan => loan.status === 'active');

    // Reset the time to midnight to compare dates only.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let overdueCount = 0;

    if (activeLoans.length === 0) {
        container.textContent = 'No active loans.';
        document.getElementById('overdue-summary').textContent = '0 Overdue Loans';
        return;
    }

    container.textContent = '';
    activeLoans.forEach(loan => {

        // A loan is overdue only if its due date is before today.
        const dueDateValue = new Date(loan.dueDate + 'T00:00:00');
        const isOverdue = dueDateValue < today;

        const item = equipment.find(e => e.id === loan.equipmentId);

        const card = document.createElement('article');
        card.className = 'loan-card';

        // Highlight overdue loans and increase the overdue count.
        if (isOverdue) {
            card.classList.add('overdue');
            overdueCount++;
        }
        card.dataset.loanId = loan.id;

        const name = document.createElement('h3');
        name.textContent = item ? item.name : 'Unknown Equipment';
        card.appendChild(name);

        const borrower = document.createElement('p');
        borrower.textContent = `Borrower: ${loan.borrowerName} (${loan.borrowerEmail})`;
        card.appendChild(borrower);

        const dueDate = document.createElement('p');
        dueDate.textContent = `Due Date: ${loan.dueDate}${isOverdue ? ' (Overdue)' : ''}`;
        card.appendChild(dueDate);

        const returnButton = document.createElement('button');
        returnButton.className = 'btn';
        returnButton.dataset.loanId = loan.id;
        returnButton.textContent = 'Mark Returned';
        card.appendChild(returnButton);

        container.appendChild(card);

    });

    // Update the summary with the correct singular or plural wording.
    document.getElementById('overdue-summary').textContent =
        `${overdueCount} Overdue ${overdueCount === 1 ? 'Loan' : 'Loans'}`;

}
async function loadCategories() {
    const equipment = await dataService.getEquipment();

    const categories = equipment.map(item => item.category);
    const uniqueCategories = [...new Set(categories)];

    const dropdown = document.getElementById('category-filter');

    uniqueCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        dropdown.appendChild(option);
    });
}
