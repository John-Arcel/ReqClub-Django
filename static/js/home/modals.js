/* Decoupled Modal Interactions for Home Slice */
function openCreateRunModal() {
    const modal = document.getElementById('createRunModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    document.body.classList.add('overflow-hidden');
    if (typeof window.initRunMapPicker === 'function') {
        requestAnimationFrame(function () {
            void window.initRunMapPicker();
        });
    }
}

function closeCreateRunModal() {
    const modal = document.getElementById('createRunModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.style.display = '';
    document.body.classList.remove('overflow-hidden');
}

function openRunDetailModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    document.body.classList.add('overflow-hidden');
}

function closeRunDetailModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('hidden');
    modal.style.display = '';
    document.body.classList.remove('overflow-hidden');
}

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeCreateRunModal();
        document.querySelectorAll('.run-detail-modal').forEach(function (modal) {
            modal.classList.add('hidden');
            modal.style.display = '';
        });
        document.body.classList.remove('overflow-hidden');
    }
});

document.addEventListener('DOMContentLoaded', function () {
    const createRunModal = document.getElementById('createRunModal');
    if (createRunModal && !createRunModal.classList.contains('hidden')) {
        createRunModal.style.display = 'flex';
        document.body.classList.add('overflow-hidden');
    }
});