/*
*******************************
**	 		MAIN.JS   		 ** 
*******************************
**						   	 **
** AUTOR: MATIAS UCEDA	   	 **
** FECHA INICIO: 11/26/2025	 **						   
**							 **
** FECHA FIN:    11/28/2025  **
**							 **
** REVISION: A			     **
**							 **
**							 **
*******************************	

NOTA: Si encuentran cambio entre español e inglés, perdón es
	  que ando mas acostumbrado a programar en inglés, aún no 
	  se me quita después de medio año aca en la TECSUP.
*/


(function () {
  //MAIN VARS
  const TRANS_TIME = 400;        //transition time in ms
  const DEBUG = false;         //makes it semi-transparent
  const OVERLAY_BASE_Z = 1000; //saw some z-shennanigans in the css, hope im right about this.

  //crear "superficie"
  const overlay = document.createElement('div');
  overlay.id = 'page-overlay';
  //aplicar pseudo-css
  Object.assign(overlay.style, {
    position: 'fixed',
    left: '0',
    right: '0',
    top: '0',
    bottom: '0',
    background: '#fff',
    opacity: '1',
    transition: `opacity ${TRANS_TIME}ms ease`,
    zIndex: String(OVERLAY_BASE_Z - 1),
  });
  if (DEBUG) overlay.style.background = 'rgba(255,0,0,0.15)'; //make it transparent for debug purposes
  document.body.appendChild(overlay);

  //def state
  let animating = false;

  //helpers
  function numericZIndexFrom(el) {
    if (!el) return null;
    const z = getComputedStyle(el).zIndex;
    const n = Number(z);
    return Number.isFinite(n) ? n : null;
  }

  //trucazo:
  //hacer que esto cubra todo menos el footer y header
  function positionOverlay() {
    const header = document.querySelector('header');
   // const footer = document.querySelector('footer');

    //get header bottom
	const headerBottom = header ? header.offsetHeight : 0;

    //get footer top
 //   const footerRect = footer ? footer.getBoundingClientRect() : null;
 //   const footerTop = footerRect ? footerRect.top : Infinity;
    overlay.style.left = '0';
    overlay.style.right = '0';
    overlay.style.top = headerBottom + 'px';

  //  if (footer && footerTop < window.innerHeight) {
   //   const bottomPx = window.innerHeight - footerTop;
  //    overlay.style.bottom = bottomPx + 'px';
  //    overlay.style.height = '';
  //  } else {
      overlay.style.bottom = '0px';
      overlay.style.height = '';
 //   }

    //calculate depth
    let headerZ = numericZIndexFrom(header);
    if (headerZ === null) headerZ = OVERLAY_BASE_Z;
    const overlayZ = Math.max(1, headerZ - 1);
    overlay.style.zIndex = String(overlayZ);

    //DEBUG
    if (DEBUG) overlay.style.background = 'rgba(255,0,0,0.12)';
    else overlay.style.background = '#fff'; //apply color
  }

  //adjust to window size
  window.addEventListener('resize', positionOverlay);
  document.addEventListener('DOMContentLoaded', positionOverlay);

  //reveal fade down
  window.addEventListener('load', () => {
    positionOverlay();

    //ensure style is applied
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        //fade away
        overlay.style.pointerEvents = 'none';
        overlay.style.opacity = '0';
        //reset anim flag
        setTimeout(() => { animating = false; }, TRANS_TIME + 20);
      });
    });
  });
	//resetear
  window.addEventListener('pageshow', (ev) => {
    positionOverlay();
    if (ev.persisted) {
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      animating = false;
    }
  });

  //DETECTAR CLICKS
  document.addEventListener('click', (e) => {
    //ignore if in middle of animation
    if (animating) {
      //prevent double clicks
      e.preventDefault();
      return;
    }

    const a = e.target.closest('a');
    if (!a) return;

	//skip misc. conditions (vi esto en stack overflow y dije porque no)
    if (a.target === '_blank' || a.hasAttribute('download') ||
        a.href.startsWith('mailto:') || a.href.startsWith('tel:')) return;

    //GO TO NEW URL 
    let url;
    try {
      url = new URL(a.href, location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      return;
    }
    e.preventDefault();
    animating = true;

    positionOverlay();
    overlay.style.pointerEvents = 'auto';

    overlay.offsetHeight;
    overlay.style.opacity = '1';

    setTimeout(() => {

      location.href = url.href;
    }, TRANS_TIME);
  });

})();


