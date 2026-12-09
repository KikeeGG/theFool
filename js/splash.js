/* Splash de inicio: se quita a los 0,9 s o al tocarlo */
(() => {
    const s = document.getElementById('splash'),
        go = () => {
            s.classList.add('out');
            setTimeout(() => s.remove(), 400)
        };
    s.addEventListener('click', go);
    setTimeout(go, matchMedia('(prefers-reduced-motion: reduce)').matches ? 500 : 900)
})();
