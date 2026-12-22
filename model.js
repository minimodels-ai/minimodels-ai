const knownModels = ["MiniPhi", "NovaTiny", "Pulse", "Solar", "Vertex", "Ember", "Lumen", "Drift"];
const requestedModel = new URLSearchParams(window.location.search).get("model");
const modelName = knownModels.includes(requestedModel) ? requestedModel : "Model";

document.title = `${modelName} - Model Introduction`;
document.querySelector("#model-name").textContent = modelName;
document.querySelector("#model-name-inline").textContent = modelName;
