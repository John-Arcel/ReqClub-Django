/* Home Feed Interactions */
function toggleTimeSlot(slotId, chevronId) {
    const slot = document.getElementById(slotId);
    const chevron = document.getElementById(chevronId);

    if (!slot) return;

    slot.classList.toggle('hidden');

    if (chevron) {
        chevron.classList.toggle('rotate-180');
    }

    if (!slot.classList.contains('hidden') && typeof window.refreshRunCardMaps === 'function') {
        requestAnimationFrame(function () {
            window.refreshRunCardMaps();
        });
    }
}