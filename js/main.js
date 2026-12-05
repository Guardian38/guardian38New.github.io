import { projectData } from "./data/projects.js";
import { PortfolioApp } from "./PortfolioApp.js";

new PortfolioApp(projectData, {
    tagBarElement: document.querySelector("#tag-bar"),
    listElement: document.querySelector("#project-list"),
    statusElement: document.querySelector("#project-status"),
});
