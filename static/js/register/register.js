/* Register Page Scripts */
document.addEventListener('DOMContentLoaded', function () {
    const usernameInput = document.querySelector('.auth-form input[name="username"]');
    if (usernameInput && !usernameInput.value) {
        usernameInput.focus();
    }
});
