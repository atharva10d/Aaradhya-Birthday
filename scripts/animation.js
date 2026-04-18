document.addEventListener('DOMContentLoaded', () => {

    //======================================================================
    // 1. SETUP & INITIALIZATION
    //======================================================================

    const pages = Array.from(document.querySelectorAll('.ict-invit-page'));
    const DOODLE_ASSETS = Array.from({ length: 16 }, (_, i) => `assets/${i + 1}.png`);
    
    const preloadedDoodleImages = DOODLE_ASSETS.map(src => {
        const img = new Image();
        img.src = src;
        return img;
    });

    const FULL_BORDER_POSITIONS = [
        { asset: '7.png',  x: 7,   y: 6,   s: 1.1, r: -15 }, { asset: '3.png',  x: 25,  y: 5,   s: 1.2, r: 5   }, { asset: '1.png',  x: 75,  y: 5,   s: 0.9, r: 15  }, { asset: '10.png', x: 93,  y: 8,   s: 1.0, r: 10  },
        { asset: '8.png',  x: 6,   y: 28,  s: 1.0, r: 15  }, { asset: '13.png', x: 7,   y: 50,  s: 1.2, r: -10 }, { asset: '11.png', x: 8,   y: 72,  s: 1.1, r: 5   },
        { asset: '9.png',  x: 94,  y: 30,  s: 0.9, r: -10 }, { asset: '12.png', x: 93,  y: 55,  s: 1.1, r: 10  }, { asset: '6.png',  x: 92,  y: 75,  s: 1.0, r: -5  },
        { asset: '14.png', x: 10,  y: 93,  s: 1.1, r: -10 }, { asset: '4.png',  x: 30,  y: 92,  s: 0.9, r: 15  }, { asset: '2.png',  x: 50,  y: 94,  s: 0.8, r: -5  }, { asset: '5.png',  x: 68,  y: 93,  s: 0.9, r: 10  }, { asset: '15.png', x: 83,  y: 91,  s: 1.2, r: -10 }, { asset: '16.png', x: 95,  y: 92,  s: 1.3, r: 5   }
    ];

    let animationCleanup = [];

    //======================================================================
    // 2. CORE SEQUENCE & HELPER FUNCTIONS
    //======================================================================

    const sequenceManager = {
        currentStep: 0,
        next: function() {
            if (this.currentStep < pages.length - 1) {
                this.currentStep++;
                this.showCurrentStep();
            }
        },
        showCurrentStep: function() {
            const oldPage = document.querySelector('.ict-invit-page-active');
            const newPage = pages[this.currentStep];

            if(animationCleanup.length > 0) {
                animationCleanup.forEach(cleanup => cleanup());
                animationCleanup = [];
            }

            const tl = gsap.timeline({
                onComplete: () => {
                    if (oldPage) oldPage.classList.remove('ict-invit-page-active');
                    setupScene(this.currentStep);
                }
            });

            if (oldPage) {
                tl.to(oldPage, { duration: 0.5, opacity: 0, ease: 'power2.in' });
            }

            newPage.classList.add('ict-invit-page-active');
            tl.to(newPage, { duration: 0.5, opacity: 1, ease: 'power2.out' });
        }
    };
    
    function setupScene(sceneIndex) {
        animationCleanup = []; 
        const page = pages[sceneIndex];
        switch (page.id) {
            case 'ict-invit-page-1': setupFireworksScene(); break;
            case 'ict-invit-page-2': setupTitleScene(); break;
            case 'ict-invit-page-3': setupGamePromptScene(); break;
            case 'ict-invit-page-4': setupCakeScene(); break;
            case 'ict-invit-page-5': setupDetailsScene(); break;
        }
    }

    function splitTextIntoSpans(selector) {
        const element = document.querySelector(selector);
        if (!element) return null;
        const text = element.innerText;
        element.innerHTML = text.split('').map(char => 
            `<span class="ict-invit-char-anim-char">${char === ' ' ? ' ' : char}</span>`
        ).join('');
        return element.children;
    }

    function setupPermanentDoodles() {
        const container = document.querySelector('.ict-invit-permanent-doodle-border');
        if (!container) return;

        FULL_BORDER_POSITIONS.forEach(pos => {
            const doodle = document.createElement('div');
            doodle.classList.add('ict-invit-doodle-asset');
            const doodleWidth = window.innerWidth > 768 ? 85 : 55; 
            doodle.style.backgroundImage = `url(assets/${pos.asset})`;
            doodle.style.width = `${doodleWidth * pos.s}px`;
            doodle.style.height = `${doodleWidth * pos.s}px`;
            
            gsap.set(doodle, {
                left: `${pos.x}%`, top: `${pos.y}%`, rotation: pos.r,
                xPercent: -50, yPercent: -50, scale: 0
            });
            container.appendChild(doodle);
        });

        gsap.to('.ict-invit-doodle-asset', {
            opacity: 1, scale: 1,
            stagger: { each: 0.08, from: "random" },
            duration: 1, ease: 'back.out(1.7)', delay: 0.5
        });
    }

    //======================================================================
    // 3. SCENE-SPECIFIC SETUP FUNCTIONS
    //======================================================================

    function setupFireworksScene() {
        const canvas = document.getElementById('ict-invit-fireworks-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        let particles = [], rafId;
        
        class FireworkParticle { constructor(x,y,targetX,targetY,isExplosion){this.x=x;this.y=y;this.targetX=targetX;this.targetY=targetY;this.isExplosion=isExplosion;this.dead=false;this.angle=Math.random()*Math.PI*2;this.size=isExplosion?gsap.utils.random(35,55):3;this.speed=isExplosion?gsap.utils.random(1,4):3;this.alpha=1;this.image=preloadedDoodleImages[Math.floor(Math.random()*preloadedDoodleImages.length)];} update(){if(this.dead)return;let dx=this.targetX-this.x,dy=this.targetY-this.y;if(Math.abs(dx)<3&&Math.abs(dy)<3&&!this.isExplosion){this.explode();this.dead=true;}else if(this.isExplosion){this.x+=Math.cos(this.angle)*this.speed*3;this.y+=Math.sin(this.angle)*this.speed*3;this.speed*=0.97;this.alpha-=0.025;if(this.alpha<=0)this.dead=true;}else{this.x+=dx*0.05;this.y+=dy*0.05;}} draw(){ctx.globalAlpha=this.alpha;ctx.setTransform(1,0,0,1,this.x,this.y);ctx.rotate(this.angle);ctx.drawImage(this.image,-this.size/2,-this.size/2,this.size,this.size);ctx.setTransform(1,0,0,1,0,0);} explode(){for(let i=0;i<15;i++){particles.push(new FireworkParticle(this.x,this.y,null,null,true));}}}
        const launchFirework=()=>particles.push(new FireworkParticle(canvas.width/2,canvas.height,gsap.utils.random(0,canvas.width),gsap.utils.random(0,canvas.height/2),false));
        function fireworksLoop(){rafId=requestAnimationFrame(fireworksLoop);ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(255,251,242,0.2)';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over';particles=particles.filter(p=>!p.dead);particles.forEach(p=>{p.update();p.draw();});}
        
        const fireworksInterval = setInterval(launchFirework, 700);
        fireworksLoop();

        gsap.set(".ict-invit-main-title", { visibility: 'visible' });
        const chars = splitTextIntoSpans(".ict-invit-main-title");

        gsap.from(chars, {
            duration: 0.8,
            opacity: 0,
            y: -50,
            rotation: gsap.utils.wrap([-20, 20]),
            ease: "back.out(1.7)",
            stagger: 0.08,
            delay: 1.5
        });

        gsap.delayedCall(6, () => sequenceManager.next());
        animationCleanup.push(() => { clearInterval(fireworksInterval); cancelAnimationFrame(rafId); });
    }
    
    function setupTitleScene() {
        gsap.set(".ict-invit-event-title", { visibility: 'visible' });
        const chars = splitTextIntoSpans(".ict-invit-event-title");
        const tl = gsap.timeline({ onComplete: () => gsap.delayedCall(2.5, () => sequenceManager.next()) });

        tl.from(chars, {
            duration: 1, y: "-200%", ease: "bounce.out",
            opacity: 0, stagger: { amount: 0.5, from: "random" }
        });
        
        animationCleanup.push(() => tl.kill());
    }

    function setupGamePromptScene() {
        const promptContainer = document.getElementById('ict-invit-game-prompt');
        const gameWrapper = document.getElementById('ict-invit-game-wrapper');
        const playBtn = document.getElementById('ict-invit-play-game-btn');
        const skipBtn = document.getElementById('ict-invit-skip-game-btn');
        let timeoutId;

        gsap.set(promptContainer, { visibility: 'visible' });
        gsap.set(gameWrapper, { display: 'none' });
        gsap.set(promptContainer, { display: 'flex', flexDirection: 'column', alignItems: 'center' });
        
        const showGame = () => { clearTimeout(timeoutId); gsap.timeline().to(promptContainer,{opacity:0,scale:0.8,duration:0.3,onComplete:()=>promptContainer.style.display='none'}).set(gameWrapper,{display:'block',opacity:0,scale:0.8}).to(gameWrapper,{opacity:1,scale:1,duration:0.3,onComplete:setupGame}); };
        const skipGame = () => { clearTimeout(timeoutId); sequenceManager.next(); };
        
        playBtn.addEventListener('click', showGame, { once: true });
        skipBtn.addEventListener('click', skipGame, { once: true });
        timeoutId = setTimeout(skipGame, 10000);
        
        gsap.from(promptContainer.children, { opacity: 0, scale: 0.8, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.1 });
        animationCleanup.push(() => clearTimeout(timeoutId));
    }
    
    function setupGame() {
        const grid=document.getElementById('ict-invit-memory-grid'),movesCounter=document.getElementById('ict-invit-moves-count');grid.innerHTML='';let moves=0,firstCard=null,secondCard=null,lockBoard=false,matchedPairs=0;const gameDoodles=DOODLE_ASSETS.slice(0,8),cardPairs=[...gameDoodles,...gameDoodles].sort(()=>0.5-Math.random());cardPairs.forEach(src=>{const card=document.createElement('div');card.classList.add('ict-invit-memory-card');card.dataset.id=src;card.innerHTML=`<div class="ict-invit-memory-card-inner"><div class="ict-invit-memory-card-front" style="background-image: url(${src})"></div><div class="ict-invit-memory-card-back"><img src="assets/1.png" alt="Card Back Doodle"></div></div>`;card.addEventListener('click',()=>flipCard(card));grid.appendChild(card);});function flipCard(card){if(lockBoard||card===firstCard||card.querySelector('.ict-invit-memory-card-inner').classList.contains('ict-invit-flipped'))return;card.querySelector('.ict-invit-memory-card-inner').classList.add('ict-invit-flipped');if(!firstCard){firstCard=card;return;}secondCard=card;moves++;movesCounter.textContent=moves;lockBoard=true;checkForMatch();}function checkForMatch(){const isMatch=firstCard.dataset.id===secondCard.dataset.id;isMatch?disableCards():unflipCards();}function disableCards(){gsap.to([firstCard,secondCard],{scale:1.1,duration:0.2,yoyo:true,repeat:1});matchedPairs++;resetBoard();if(matchedPairs===gameDoodles.length){gsap.to(grid.querySelectorAll('.ict-invit-memory-card'),{scale:0,opacity:0,stagger:0.05,delay:1,onComplete:()=>sequenceManager.next()});}}function unflipCards(){gsap.delayedCall(1,()=>{firstCard.querySelector('.ict-invit-memory-card-inner').classList.remove('ict-invit-flipped');secondCard.querySelector('.ict-invit-memory-card-inner').classList.remove('ict-invit-flipped');resetBoard();});}const resetBoard=()=>{[firstCard,secondCard]=[null,null];lockBoard=false;};gsap.from(grid.children,{scale:0,stagger:0.05,duration:0.5,ease:'back.out(2)'});
    }

    function setupCakeScene() {
        const cakeButton = document.getElementById('ict-invit-cake-button');
        const MASTER_TL = gsap.timeline({ paused: true, onComplete: () => gsap.delayedCall(1.5, () => sequenceManager.next()) });
        document.querySelectorAll('.ict-invit-cake-sprinkle').forEach(s=>{const c=['#ff74a4','#f8b82e','#83e377','#75abff','#6c469b'];gsap.set(s,{'--ict-invit-sprinkle-color':c[Math.floor(Math.random()*c.length)]});});
        MASTER_TL.set('.ict-invit-cake-svg',{display:'block'}).to(cakeButton,{scale:1.2,duration:0.2}).to('.ict-invit-cake-button-text',{opacity:0,duration:0.2},"<").to('#ict-invit-frosting',{scaleY:1,duration:1},0).to('#ict-invit-frosting',{duration:1,morphSVG:'.ict-invit-cake-frosting-end'},0).to('.ict-invit-cake-sprinkle',{scale:1,duration:0.06,stagger:0.02}).set('.ict-invit-cake-face',{display:'none'}).set('.ict-invit-cake-face-straining',{display:'block'}).to(cakeButton,{x:1,y:1,repeat:13,duration:0.1,onComplete:()=>{gsap.set('.ict-invit-cake-face-straining',{display:'none'});gsap.set('.ict-invit-cake-face',{display:'block'});}}).to('.ict-invit-cake-candle',{scaleY:1,duration:0.2,stagger:0.2,ease:'elastic.out(1,0.5)'}).to('.ict-invit-cake-candle',{'--ict-invit-flame':1,stagger:0.2,duration:0.1}).to({}, {duration: 2.5}).to('.ict-invit-cake-candle',{'--ict-invit-flame':0,duration:0.3}).to(cakeButton,{scale:1,duration:0.2},">").to('.ict-invit-cake-button-text',{text:"Yay!",opacity:1,duration:0.2}).set('.ict-invit-cake-svg',{display:'none',delay:0.5});
        cakeButton.onclick = () => { if (!MASTER_TL.isActive()) { MASTER_TL.restart(); } };
        
        gsap.set(".ict-invit-cake-text-container", { visibility: 'visible' });
        const titleChars = splitTextIntoSpans('.ict-invit-cake-title');
        const subtitleChars = splitTextIntoSpans('.ict-invit-cake-subtitle');
        const tl = gsap.timeline();
        tl.from([...titleChars, ...subtitleChars], {
            duration: 1, y: -100, opacity: 0,
            ease: "power2.inOut",
            stagger: { each: 0.1, from: "random" }
        });
            
        animationCleanup.push(() => MASTER_TL.kill(), () => tl.kill());
    }
    
    // <-- FINAL, CORRECTED VERSION of the details scene animation.
    function setupDetailsScene() {
        const wrapper = document.querySelector(".ict-invit-details-text-wrapper");
        gsap.set(wrapper, { visibility: 'visible' });

        // --- SIMPLE & ROBUST MASTER TIMELINE ---
        // This targets all direct children of the wrapper, including the button container.
        // It animates them in one by one with a simple fade-in. This is the most
        // reliable method to ensure EVERYTHING appears, especially the buttons.
        const masterTl = gsap.timeline();
        masterTl.from(wrapper.children, {
            duration: 0.5,
            opacity: 0,
            y: 20,
            ease: "power2.out",
            stagger: 0.1
        });

        // --- HAPPY RAIN ANIMATION ---
        const doodleContainer = document.querySelector('#ict-invit-page-5 .ict-invit-page-content');
        const createRainDoodle = () => {
            if (!preloadedDoodleImages.length) return;
            const doodle = preloadedDoodleImages[gsap.utils.random(0, preloadedDoodleImages.length - 1, 1)].cloneNode();
            doodle.style.position = 'absolute';
            doodle.style.zIndex = '0';
            doodle.style.width = gsap.utils.random(40, 80) + 'px';
            doodle.style.height = 'auto';

            doodleContainer.appendChild(doodle);

            gsap.fromTo(doodle, 
                { top: -100, left: gsap.utils.random(0, window.innerWidth), rotation: gsap.utils.random(0, 360) },
                { 
                    y: window.innerHeight + 200,
                    rotation: "+=" + gsap.utils.random(-180, 180),
                    duration: gsap.utils.random(4, 8),
                    ease: "none",
                    onComplete: () => doodle.remove()
                }
            );
        };
        const rainInterval = setInterval(createRainDoodle, 300);

        // --- CLEANUP ---
        animationCleanup.push(() => {
            masterTl.kill();
            clearInterval(rainInterval);
        });
    }

    //======================================================================
    // 5. INITIAL LAUNCH
    //======================================================================
    setupPermanentDoodles();
    sequenceManager.showCurrentStep();
});