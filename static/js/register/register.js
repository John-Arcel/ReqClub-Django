/* Register Page Scripts */
function lockRegisterScale() {
    const appWindow = document.querySelector('.app-window');
    if (!appWindow) return;

    const scaleX = window.innerWidth / 1280;
    const scaleY = window.innerHeight / 720;
    const scale = Math.max(scaleX, scaleY);

    appWindow.style.transform = `scale(${scale})`;
}

window.addEventListener('resize', lockRegisterScale);
lockRegisterScale();

document.addEventListener('DOMContentLoaded', function () {
    lockRegisterScale();
    const usernameInput = document.querySelector('.auth-form input[name="username"]');
    if (usernameInput && !usernameInput.value) {
        usernameInput.focus();
    }
});