/* Profile Avatar Instant Preview */
document.addEventListener('DOMContentLoaded', function () {
    const fileInput = document.getElementById('profileImageInput');
    const previewImg = document.getElementById('profileAvatarPreview');
    const fallbackEl = document.getElementById('profileAvatarFallback');
    const photoHint = document.getElementById('profilePhotoHint');

    if (!fileInput || !previewImg) return;

    fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (event) {
            if (event.target && typeof event.target.result === 'string') {
                previewImg.src = event.target.result;
                previewImg.classList.remove('hidden');
                if (fallbackEl) {
                    fallbackEl.classList.add('hidden');
                }
                if (photoHint) {
                    photoHint.textContent = 'Selected: ' + file.name + ' (click Save Profile to apply)';
                }
            }
        };
        reader.readAsDataURL(file);
    });
});