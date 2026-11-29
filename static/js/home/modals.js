function openCreateRunModal() {
    const modal = document.getElementById('createRunModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    document.body.classList.add('overflow-hidden');
}

function closeCreateRunModal() {
    const modal = document.getElementById('createRunModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.style.display = 'none';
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
    modal.style.display = 'none';
    document.body.classList.remove('overflow-hidden');
}

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeCreateRunModal();
        document.querySelectorAll('.run-detail-modal').forEach(function (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        });
        document.body.classList.remove('overflow-hidden');
    }
});