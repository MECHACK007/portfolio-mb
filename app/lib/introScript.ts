// Runs before paint so returning visitors never see a flash of the intro curtain.
export const introScript = `try{if(sessionStorage.getItem("portfolio_intro_loaded")){document.documentElement.dataset.intro="seen"}}catch(e){}`;
