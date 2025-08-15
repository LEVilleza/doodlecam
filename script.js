const videoElement = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const ctx = canvasElement.getContext('2d');
const dotButton = document.getElementById('dotButton');
const circlesButton = document.getElementById('circlesButton');
const doodleButton = document.getElementById('doodleButton');

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

const fingers = [
  {tip: 4, pip: 2, color: 'red', isThumb: true},
  {tip: 8, pip: 6, color: 'green'},
  {tip: 12, pip: 10, color: 'blue'},
  {tip: 16, pip: 14, color: 'orange'},
  {tip: 20, pip: 18, color: 'purple'}
];

let mode = "circles"; // "dots", "circles", or "doodle"


const paths = fingers.map(() => []);

function isExtended(landmarks, tip, pip, isThumb = false, handLabel = "Right") {
  if (isThumb) {
    if (handLabel === "Left") return landmarks[tip].x > landmarks[pip].x;
    if (handLabel === "Right") return landmarks[tip].x < landmarks[pip].x;
  } else {
    return landmarks[tip].y < landmarks[pip].y;
  }
}

function drawCircles(x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, 5 * Math.PI);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawDots(x, y, finger) {
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, 2 * Math.PI);
  ctx.fillStyle = finger.color;
  ctx.fill();
}

dotButton.addEventListener("click", () => mode = "dots");
circlesButton.addEventListener("click", () => mode = "circles");
doodleButton.addEventListener("click", () => mode = "doodle");

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.5
});

hands.onResults(results => {
  ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  if (results.multiHandLandmarks && results.multiHandedness) {
    for (let i = 0; i < results.multiHandLandmarks.length; i++) {
      const landmarks = results.multiHandLandmarks[i];
      const handLabel = results.multiHandedness[i].label;

      fingers.forEach((finger, idx) => {
        if (landmarks[finger.tip] && landmarks[finger.pip] &&
            isExtended(landmarks, finger.tip, finger.pip, finger.isThumb, handLabel)) {
          const x = landmarks[finger.tip].x * canvasElement.width;
          const y = landmarks[finger.tip].y * canvasElement.height;

          switch(mode) {
            case "dots":
              drawDots(x, y, finger);
              paths[idx] = [];
              break;
            case "circles":
              drawCircles(x, y);
              paths[idx] = [];
              break;
            case "doodle":
              paths[idx].push({x, y});
              ctx.beginPath();
              ctx.strokeStyle = finger.color;
              ctx.lineWidth = 3;
              ctx.moveTo(paths[idx][0].x, paths[idx][0].y);
              for (let j = 1; j < paths[idx].length; j++) {
                ctx.lineTo(paths[idx][j].x, paths[idx][j].y);
              }
              ctx.stroke();
              break;
          }
        } else {
          if (mode === "doodle") paths[idx] = [];
        }
      });
    }
  }
});

const camera = new Camera(videoElement, {
  onFrame: async () => {
    await hands.send({ image: videoElement });
  },
  width: 960,
  height: 540
});
camera.start();
