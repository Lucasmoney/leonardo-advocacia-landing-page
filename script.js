document.addEventListener("DOMContentLoaded", () => {
    // Nav scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Image Sequence Animation Logic
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        console.log("Canvas Hero detectado. Iniciando carregamento de quadros...");
        const ctx = canvas.getContext('2d');
        const frameCount = 74;
        const currentFrame = index => (
            `animation/Lady_Justice_statue_202604062045_${(index + 4).toString().padStart(3, '0')}.jpg`
        );

        const images = [];
        let loadedImages = 0;

        // Preload images
        for (let i = 0; i < frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            img.onload = () => {
                loadedImages++;
                console.log(`Carregando quadro ${i+1}/${frameCount}`);
                // Start animation as soon as at least 10 frames are loaded for immediate feedback
                if (loadedImages === 10 || loadedImages === frameCount) {
                    if (!animationInterval) {
                        console.log("Iniciando visualização inicial...");
                        initAnimation();
                    }
                }
            };
            img.onerror = () => {
                loadedImages++; // Count failed as "processed" to avoid blocking
                console.error("Erro ao carregar o quadro: " + img.src);
                if (loadedImages === frameCount && !animationInterval) {
                    initAnimation();
                }
            };
            images.push(img);
        }

        let animationFrameIndex = 0;
        let animationDirection = 1; // 1 for forward, -1 for backward
        let animationInterval;
        
        function initAnimation() {
            // Setup canvas size
            const updateCanvasSize = () => {
                const parent = canvas.parentElement;
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
                console.log(`Canvas redimensionado: ${canvas.width}x${canvas.height}`);
                drawFrame(animationFrameIndex);
            }
            
            window.addEventListener('resize', updateCanvasSize);
            updateCanvasSize();

            // Clear any existing interval
            if (animationInterval) clearInterval(animationInterval);

            // Ping-pong loop animation at 18fps (slightly slower for fluidity)
            animationInterval = setInterval(() => {
                animationFrameIndex += animationDirection;
                
                if (animationFrameIndex >= frameCount - 1) {
                    animationDirection = -1;
                } else if (animationFrameIndex <= 0) {
                    animationDirection = 1;
                }
                
                drawFrame(animationFrameIndex);
            }, 1000 / 18);
        }

        function drawFrame(index) {
            const img = images[index];
            if (!img || img.width === 0 || !img.complete) {
                // If this frame is not ready, try to find the nearest previous ready frame
                for (let i = index; i >= 0; i--) {
                    if (images[i] && images[i].width > 0 && images[i].complete) {
                        ctx.drawImage(images[i], ...getDrawParams(images[i]));
                        return;
                    }
                }
                return;
            }

            const [offsetX, offsetY, drawWidth, drawHeight] = getDrawParams(img);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        }

        function getDrawParams(img) {
            const canvasRatio = canvas.width / canvas.height;
            const imgRatio = img.width / img.height;
            
            let drawWidth = canvas.width;
            let drawHeight = canvas.height;
            let offsetX = 0;
            let offsetY = 0;

            if (canvasRatio > imgRatio) {
                drawHeight = canvas.width / imgRatio;
                offsetY = (canvas.height - drawHeight) / 2;
            } else {
                drawWidth = canvas.height * imgRatio;
                // Align image to the right (since statue is on the right side)
                // Shift more to ensure character is visible on narrow screens
                offsetX = canvas.width - drawWidth;
            }
            return [offsetX, offsetY, drawWidth, drawHeight];
        }
    }
});
