/**
 * Team C: 모바일 대응
 */

export function setupMobileSupport() {
    document.addEventListener('dblclick', (e) => {
        e.preventDefault();
    });

    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    document.body.style.WebkitTouchCallout = 'none';
    document.body.style.WebkitUserSelect = 'none';
}

export function getTouchCoords(event) {
    let x, y;

    if (event.touches && event.touches.length > 0) {
        const touch = event.touches[0];
        x = touch.clientX;
        y = touch.clientY;
    } else if (event.clientX && event.clientY) {
        x = event.clientX;
        y = event.clientY;
    }

    if (event.target && event.target instanceof HTMLCanvasElement) {
        const rect = event.target.getBoundingClientRect();
        x -= rect.left;
        y -= rect.top;
    }

    return { x, y };
}
