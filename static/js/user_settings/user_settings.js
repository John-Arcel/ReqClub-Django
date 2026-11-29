document.addEventListener('DOMContentLoaded', function () {
    const toggle = document.getElementById('darkModeToggle');
    if (!toggle) return;

    localStorage.setItem('reqclub_dark_mode', String(toggle.checked));

    toggle.addEventListener('change', function () {
        document.documentElement.classList.toggle('dark', toggle.checked);
        localStorage.setItem('reqclub_dark_mode', String(toggle.checked));
    });
});