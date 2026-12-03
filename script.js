const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const tool = document.getElementById("tool");
const colorPicker = document.getElementById("colorPicker");
const lineWidth = document.getElementById("lineWidth");
const widthValue = document.getElementById("widthValue");

const clearBtn = document.getElementById("clear");
const undoBtn = document.getElementById("undo");
const downloadBtn = document.getElementById("download");

let color = "#000000";
let drawing = false;
let startX = 0;
let startY = 0;
let history = [];
let savedCanvas = null;

// White canvas background
ctx.fillStyle = "white";
ctx.fillRect(0, 0, canvas.width, canvas.height);

// Get mouse or touch position
function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (e.clientX - rect.left) * canvas.width / rect.width,
        y: (e.clientY - rect.top) * canvas.height / rect.height
    };
}

// Save canvas for undo
function saveHistory() {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));

    if (history.length > 30) {
        history.shift();
    }
}

// Restore previous drawing
undoBtn.addEventListener("click", function () {
    if (history.length > 0) {
        const previous = history.pop();
        ctx.putImageData(previous, 0, 0);
    }
});

// Choose a color
document.querySelectorAll(".color").forEach(button => {
    button.addEventListener("click", function () {
        color = this.dataset.color;
        colorPicker.value = color;
    });
});

colorPicker.addEventListener("input", function () {
    color = this.value;
});

// Change line width
lineWidth.addEventListener("input", function () {
    widthValue.textContent = this.value;
});

// Start drawing
canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();

    const pos = getPosition(e);

    drawing = true;
    startX = pos.x;
    startY = pos.y;

    saveHistory();

    savedCanvas = ctx.getImageData(0, 0, canvas.width, canvas.height);

    canvas.setPointerCapture(e.pointerId);

    ctx.beginPath();
    ctx.moveTo(startX, startY);
});

// Draw while moving
canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return;

    e.preventDefault();

    const pos = getPosition(e);
    const selectedTool = tool.value;

    if (selectedTool === "brush" || selectedTool === "eraser") {

        ctx.strokeStyle = selectedTool === "eraser" ? "white" : color;
        ctx.lineWidth = lineWidth.value;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

    } else {

        ctx.putImageData(savedCanvas, 0, 0);

        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth.value;
        ctx.lineCap = "round";

        ctx.beginPath();

        if (selectedTool === "line") {

            ctx.moveTo(startX, startY);
            ctx.lineTo(pos.x, pos.y);

        } else if (selectedTool === "rectangle") {

            ctx.rect(
                startX,
                startY,
                pos.x - startX,
                pos.y - startY
            );

        } else if (selectedTool === "circle") {

            const radius = Math.sqrt(
                Math.pow(pos.x - startX, 2) +
                Math.pow(pos.y - startY, 2)
            );

            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
        }

        ctx.stroke();
    }
});

// Stop drawing
function stopDrawing() {
    if (!drawing) return;

    drawing = false;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

// Clear canvas
clearBtn.addEventListener("click", function () {
    saveHistory();

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
});

// Download drawing
downloadBtn.addEventListener("click", function () {
    const link = document.createElement("a");

    link.download = "my-drawing.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});