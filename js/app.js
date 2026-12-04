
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
        // console.log(categoryFilter.value);
        renderEquipmentList();
    });

    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    document.getElementById('return-date').min = localDate;

    const container = document.getElementById('equipment-list');
    container.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-equipment-id]');

        if (!button) return;

        selectedEquipmentId = button.dataset.equipmentId;

        // alert(`Selected equipment: ${button.dataset.equipmentId}`);
        document.getElementById('checkout-form').reset();
        document.getElementById('checkout-modal').showModal();
        /* document.getElementById('borrower-name').focus();
        document.getElementById('borrower-email').value = ''
        document.getElementById('return-date').value = ''; */
    });
}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();

    const selectCategory = document.getElementById('category-filter').value;

    const filteredItems = items.filter(item =>
        selectCategory === 'all' || item.category === selectCategory
    );

    container.textContent = '';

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
    // alert('Form submitted successfully!');

    const borrowerName = document.getElementById('borrower-name').value;
    const borrowerEmail = document.getElementById('borrower-email').value;
    const dueDate = document.getElementById('return-date').value;

    // alert(`${selectedEquipmentId}, ${borrowerName}, ${borrowerEmail}, ${dueDate}`);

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

/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */
async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');
    const loans = await dataService.getLoans();
    const equipment = await dataService.getEquipment();

    if (loans.length === 0) {
        container.textContent = 'No active loans.';
        return;
    }

    container.textContent = '';
    loans.forEach(loan => {

        const item = equipment.find(e => e.id === loan.equipmentId);

        const card = document.createElement('article');
        card.className = 'loan-card';
        card.dataset.loanId = loan.id;

        const name = document.createElement('h4')
        name.textContent = item ? item.name : 'Unknown Equipment';
        card.appendChild(name);

        const borrower = document.createElement('p');
        borrower.textContent = `Borrower: ${loan.borrowerName} (${loan.borrowerEmail})`;
        card.appendChild(borrower);

        const dueDate = document.createElement('p');
        dueDate.textContent = `Due Date: ${loan.dueDate}`;
        card.appendChild(dueDate);

        container.appendChild(card);

    });

}
async function loadCategories() {
    const equipment = await dataService.getEquipment();
    console.log(equipment);

    const categories = equipment.map(item => item.category);
    const uniqueCategories = [...new Set(categories)];

    const dropdown = document.getElementById('category-filter');

    uniqueCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        dropdown.appendChild(option);
    })

    console.log(uniqueCategories);
    console.log(categories);

}
