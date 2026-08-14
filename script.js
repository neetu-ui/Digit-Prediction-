// Target API endpoint on Render (Note trailing slash matching backend route)
const API_URL = "https://day3-fdp-3.onrender.com/predict/";

// Canvas Setup
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let isDrawing = false;

ctx.strokeStyle = "white";
ctx.lineWidth = 18;
ctx.lineCap = "round";
ctx.lineJoin = "round";

function startDrawing(e) {
    isDrawing = true;
    draw(e);
}
function stopDrawing() {
    isDrawing = false;
    ctx.beginPath();
}
function draw(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

canvas.addEventListener("mousedown", startDrawing);
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("mousemove", draw);

canvas.addEventListener("touchstart", startDrawing);
canvas.addEventListener("touchend", stopDrawing);
canvas.addEventListener("touchmove", draw);

function clearCanvas() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    document.getElementById("result").innerText = "-";
    document.getElementById("confidence").innerText = "Confidence: -";
}
clearCanvas();

// Tab Switching
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    if(tab === 'draw') {
        document.querySelectorAll('.tab-btn')[0].classList.add('active');
        document.getElementById('drawTab').classList.add('active');
    } else {
        document.querySelectorAll('.tab-btn')[1].classList.add('active');
        document.getElementById('uploadTab').classList.add('active');
    }
}

// Prediction Handlers
function predictFromCanvas() {
    canvas.toBlob((blob) => {
        sendApiRequest(blob);
    }, "image/png");
}

function predictFromFile() {
    const fileInput = document.getElementById("fileInput");
    if (!fileInput.files[0]) {
        alert("Please select an image file first.");
        return;
    }
    sendApiRequest(fileInput.files[0]);
}

// API Request Execution
async function sendApiRequest(imageBlob) {
    const formData = new FormData();
    formData.append("file", imageBlob, "digit.png");

    const loading = document.getElementById("loading");
    const resultDiv = document.getElementById("result");
    const confidenceDiv = document.getElementById("confidence");
    
    loading.style.display = "block";
    resultDiv.innerText = "-";
    confidenceDiv.innerText = "Confidence: -";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.error) {
            alert("Backend Error: " + data.error);
            return;
        }

        resultDiv.innerText = data.prediction !== undefined ? data.prediction : "-";
        if (data.confidence !== undefined) {
            confidenceDiv.innerText = `Confidence: ${(data.confidence * 100).toFixed(2)}%`;
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Prediction failed: " + error.message);
    } finally {
        loading.style.display = "none";
    }
}
