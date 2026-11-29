function lockLoginScale() {
    const appWindow = document.querySelector('.app-window');
    if (!appWindow) return;

    const scaleX = window.innerWidth / 1280;
    const scaleY = window.innerHeight / 720;
    const scale = Math.max(scaleX, scaleY);

    appWindow.style.transform = `scale(${scale})`;
}

window.addEventListener('resize', lockLoginScale);
lockLoginScale();
