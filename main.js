import { drawDeficitDebt } from "./script.js";
import { drawSpendingGDP } from "./script3.js";
import { drawTaxChart } from "./script4.js";

let scene = 0;
const scenes = [drawDeficitDebt, drawSpendingGDP, drawTaxChart];

function renderScene() {
    scenes[scene]();
}

document.getElementById("btnNext").addEventListener("click", () => {
    if (scene < scenes.length - 1) {
        scene++;
        renderScene();
    }
});

document.getElementById("btnBack").addEventListener("click", () => {
    if (scene > 0) {
        scene--;
        renderScene();
    }
});

renderScene();

