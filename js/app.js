import Model from './model/Model.js';
import View from './view/View.js';
import Controller from './controller/Controller.js';

const initApp = () => {
    const app = new Controller(new Model(), new View());
    app.init();
    console.log("App initialized");
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
