var canvas = document.getElementById("piano");
var ctx = canvas.getContext("2d");
var messageBox = document.getElementById("message");
var statusBox = document.getElementById("status");

var notes = [];
for (var n = 1; n <= 8; n++) {
  notes.push(document.getElementById("note" + n));
}
var tick = document.getElementById("tick");
var heartbeat = document.getElementById("heartbeat");
var crowd = document.getElementById("crowd");
var applause = document.getElementById("applause");

crowd.addEventListener("ended", function () {
  crowd.currentTime = 0;
  crowd.play();
});

var keys = ["a", "s", "d", "f", "g", "h", "j", "k"];
var keysCaps = ["A", "S", "D", "F", "G", "H", "J", "K"];
var isDown = [false, false, false, false, false, false, false, false];
var passage = [0, 2, 4, 7, 4, 2, 1, 0];
var sceneNames = ["Practice", "Rehearsal", "Backstage", "Stage", "Silence"];
var bgColors = ["#2a3042", "#3a3a46", "#33263f", "#3d1818", "#1c1c24"];

var scene = 0;
var step = 0;
var mistakes = 0;
var presses = 0;
var tempo = 900;
var fear = 0;
var beat = 0;
var breathing = false;
var shake = 0;
var redFlash = 0;
var glow = [0, 0, 0, 0, 0, 0, 0, 0];
var metro;
var timer;
var message = "";

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.onresize = resize;
resize();

function updateText() {
  var status = sceneNames[scene] + " (" + (scene + 1) + "/5)";
  if (scene === 0 || scene === 1 || scene === 3) {
    status = status + "  ·  keys: A S D F G H J K";
  }
  if (scene === 1 || scene === 3) {
    status = status + "  ·  notes: " + step + "/8  ·  mistakes: " + mistakes;
  }
  statusBox.textContent = status;
  messageBox.textContent = message;
}

function startMetro() {
  clearInterval(metro);
  metro = setInterval(function () {
    tick.currentTime = 0;
    tick.play();
  }, tempo);
}

function setScene(s) {
  scene = s;
  step = 0;
  clearInterval(metro);
  clearTimeout(timer);
  heartbeat.pause();
  crowd.pause();
  applause.pause();

  if (s === 0) {
    message = "You are the pianist. You have to be perfect. Nobody is listening yet. Play anything.";
  }
  if (s === 1) {
    tempo = 900;
    startMetro();
    message = "Rehearsal. Not one wrong note. Follow the glowing key. It gets faster.";
  }
  if (s === 2) {
    fear = 0.6;
    heartbeat.volume = 0.1;
    heartbeat.currentTime = 0;
    heartbeat.play();
    crowd.volume = 0.1;
    crowd.currentTime = 0;
    crowd.play();
    message = "Backstage. You can hear them out there. What if you aren't perfect? Hold the mouse button down until you calm down.";
    timer = setTimeout(function () {
      setScene(3);
    }, 15000);
  }
  if (s === 3) {
    mistakes = 0;
    message = "The hall goes quiet. Play it from memory. Every mistake is counted.";
  }
  if (s === 4) {
    message = "...";
    timer = setTimeout(function () {
      applause.volume = Math.max(0.1, 1 - mistakes * 0.1);
      applause.currentTime = 0;
      applause.play();
      if (mistakes === 0) {
        message = "Perfect. You got a standing ovation. Don't count, enjoy it. Press R to begin again.";
      } else if (mistakes <= 5) {
        message = "You thought you failed. They loved it anyway. Perfect was never the requirement. Press R to begin again.";
      } else {
        message = "You stumbled " + mistakes + " times. They clapped anyway. Perfect was never the requirement. Press R to begin again.";
      }
      updateText();
    }, 3000);
  }
  updateText();
}

function pressKey(i) {
  if (scene === 2 || scene === 4) {
    return;
  }
  glow[i] = 1;
  notes[i].currentTime = 0;
  notes[i].play();

  if (scene === 0) {
    presses++;
    if (presses >= 10) {
      message = "You have to be perfect. Nobody is listening yet. When you are ready, press SPACE.";
    }
  }

  if (scene === 1 || scene === 3) {
    if (i === passage[step]) {
      step++;
      if (scene === 1) {
        tempo = Math.max(300, tempo - 70);
        startMetro();
      }
      if (step === 8) {
        if (scene === 1) {
          setScene(2);
        } else {
          setScene(4);
        }
        return;
      }
    } else {
      mistakes++;
      shake = 14;
      redFlash = 1;
    }
  }
  updateText();
}

document.addEventListener("keydown", function (e) {
  if (e.key === " " && scene === 0 && presses >= 10) {
    e.preventDefault();
    setScene(1);
    return;
  }
  if ((e.key === "r" || e.key === "R") && scene === 4) {
    mistakes = 0;
    presses = 0;
    setScene(0);
    return;
  }
  for (var i = 0; i < 8; i++) {
    if (e.key === keys[i] || e.key === keysCaps[i]) {
      if (isDown[i] === false) {
        isDown[i] = true;
        pressKey(i);
      }
    }
  }
});

document.addEventListener("keyup", function (e) {
  for (var i = 0; i < 8; i++) {
    if (e.key === keys[i] || e.key === keysCaps[i]) {
      isDown[i] = false;
    }
  }
});

document.addEventListener("mousedown", function (e) {
  var rect = canvas.getBoundingClientRect();
  var x = (e.clientX - rect.left) * (canvas.width / rect.width);
  var y = (e.clientY - rect.top) * (canvas.height / rect.height);
  if (scene === 2) {
    breathing = true;
  } else if (y > canvas.height * 0.6) {
    var i = Math.floor(x / (canvas.width / 8));
    if (i >= 0 && i < 8) {
      pressKey(i);
    }
  }
});
document.addEventListener("mouseup", function () {
  breathing = false;
});

function drawKeys(timestamp) {
  var w = canvas.width;
  var h = canvas.height;
  var keyW = w / 8;
  var jitter = 0;
  if (scene === 3) {
    jitter = Math.min(12, 2 + mistakes);
  }

  for (var i = 0; i < 8; i++) {
    var x = i * keyW + (Math.random() - 0.5) * jitter;
    var y = h * 0.6 + (Math.random() - 0.5) * jitter;

    if (glow[i] > 0.3) {
      ctx.fillStyle = "#f5c542";
    } else {
      ctx.fillStyle = "#f5efe6";
    }
    ctx.fillRect(x + 3, y, keyW - 6, h * 0.35);
    glow[i] = glow[i] * 0.92;

    if (scene === 1 && i === passage[step]) {
      ctx.strokeStyle = "#ff5050";
      ctx.lineWidth = 6 + Math.sin(timestamp * 0.008) * 4;
      ctx.strokeRect(x + 6, y + 3, keyW - 12, h * 0.35 - 6);
    }
  }

  if (scene === 1 || scene === 3) {
    for (var d = 0; d < 8; d++) {
      ctx.beginPath();
      ctx.arc(w / 2 + (d - 3.5) * 40, h * 0.5, 10, 0, Math.PI * 2);
      if (d < step) {
        ctx.fillStyle = "#f5c542";
        ctx.fill();
      } else {
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#8a8578";
        ctx.stroke();
      }
    }
  }
}

function draw(timestamp) {
  var w = canvas.width;
  var h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = bgColors[scene];
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }
  shake = shake * 0.9;

  if (scene === 0 || scene === 1) {
    drawKeys(timestamp);
  }

  if (scene === 3) {
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.35, 120 + Math.sin(timestamp * 0.003) * 15, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 220, 120, 0.15)";
    ctx.fill();
    drawKeys(timestamp);
  }

  if (scene === 2) {
    fear = fear + 0.0012;
    if (breathing) {
      fear = fear - 0.004;
    }
    fear = Math.max(0, Math.min(1, fear));
    heartbeat.volume = 0.1 + fear * 0.9;
    crowd.volume = 0.1 + fear * 0.5;

    if (fear === 0) {
      setScene(3);
    }

    beat = beat + 0.08 + fear * 0.2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 25 + Math.sin(beat) * 10, 0, Math.PI * 2);
    ctx.fillStyle = "#c0392b";
    ctx.fill();
  }

  if (scene === 4) {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 6 + Math.sin(timestamp * 0.0015) * 2, 0, Math.PI * 2);
    ctx.fillStyle = "#777777";
    ctx.fill();
  }
  ctx.restore();

  if (scene === 2) {
    var insetX = fear * (w / 2 - 60) + Math.sin(beat) * 6 * fear;
    var insetY = fear * (h / 2 - 60) + Math.sin(beat) * 6 * fear;
    ctx.fillStyle = "#150f1c";
    ctx.fillRect(0, 0, w, insetY);
    ctx.fillRect(0, h - insetY, w, insetY);
    ctx.fillRect(0, 0, insetX, h);
    ctx.fillRect(w - insetX, 0, insetX, h);
  }

  if (redFlash > 0.02) {
    ctx.fillStyle = "rgba(255, 0, 0, " + redFlash * 0.4 + ")";
    ctx.fillRect(0, 0, w, h);
    redFlash = redFlash * 0.9;
  }

  requestAnimationFrame(draw);
}

setScene(0);
requestAnimationFrame(draw);