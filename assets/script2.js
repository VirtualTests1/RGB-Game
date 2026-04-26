var numSquares = 6;
var similarColorsCount = 3;
var colors = [];
var pickedColor;
var wrongAttempts = 0;
var maxWrongAttempts = 3;
var currentMode = "hard";
var pickerSize = 200;
var isCorrectMode = false;

var squares = document.querySelectorAll(".square");
var colorDisplay = document.getElementById("colorDisplay");
var messageDisplay = document.querySelector("#message");
var titleBar = document.getElementById("titleBar");
var resetButton = document.querySelector("#reset");
var modeButtons = document.querySelectorAll(".mode");
var sidebar = document.getElementById("sidebar");
var sidebarToggle = document.getElementById("sidebarToggle");
var colorPickerCanvas = document.getElementById("colorPicker");
var selectedColorPreview = document.getElementById("selectedColorPreview");
var selectedColorValue = document.getElementById("selectedColorValue");
var customSettings = document.getElementById("customSettings");
var squareCountSlider = document.getElementById("squareCount");
var squareCountDisplay = document.getElementById("squareCountDisplay");
var similarCountSlider = document.getElementById("similarCount");
var similarCountDisplay = document.getElementById("similarCountDisplay");
var maxWrongSlider = document.getElementById("maxWrong");
var maxWrongDisplay = document.getElementById("maxWrongDisplay");
var pickerSizeSlider = document.getElementById("pickerSize");
var pickerSizeDisplay = document.getElementById("pickerSizeDisplay");

var titleInterval;
var currentTitleHue = 0;
var titleTransitioning = false;

init();

function init() {
	setUpModeButtons();
	setUpSquares();
	setUpSidebar();
	setUpColorPicker();
	setUpCustomControls();
	setUpTitleAnimation();
	reset();
}

function setUpModeButtons() {
	for (var i = 0; i < modeButtons.length; i++) {
		modeButtons[i].addEventListener("click", function() {
			for (var j = 0; j < modeButtons.length; j++) {
				modeButtons[j].classList.remove("selected");
			}
			this.classList.add("selected");
			currentMode = this.dataset.mode;
			
			if (currentMode === "easy") {
				numSquares = 3;
				similarColorsCount = 2;
				customSettings.style.display = "none";
			} else if (currentMode === "hard") {
				numSquares = 6;
				similarColorsCount = 3;
				customSettings.style.display = "none";
			} else if (currentMode === "custom") {
				customSettings.style.display = "block";
				numSquares = parseInt(squareCountSlider.value);
				similarColorsCount = Math.min(parseInt(similarCountSlider.value), numSquares - 1);
			}
			
			reset();
		});
	}
}

function setUpSquares() {
	for (var i = 0; i < squares.length; i++) {
		squares[i].addEventListener("click", function() {
			if (isCorrectMode) return;
			
			var clickedColor = this.style.backgroundColor;
			
			if (clickedColor === pickedColor) {
				messageDisplay.textContent = "Correct!";
				resetButton.textContent = "Play Again?";
				changeColors(clickedColor);
				isCorrectMode = true;
				document.body.style.backgroundColor = clickedColor;
				document.body.classList.add("correctBackground");
			} else {
				this.style.backgroundColor = "rgba(26, 26, 26, 0)";
				this.classList.add("faded");
				messageDisplay.textContent = "Try Again";
				wrongAttempts++;
				
				if (wrongAttempts >= maxWrongAttempts) {
					messageDisplay.textContent = "Game Over! Answer: " + pickedColor;
					showAllColors();
				}
			}
		});
	}
}

function setUpSidebar() {
	sidebarToggle.addEventListener("click", function() {
		sidebar.classList.toggle("collapsed");
	});
}

function setUpColorPicker() {
	colorPickerCanvas.width = pickerSize;
	colorPickerCanvas.height = pickerSize;
	drawColorPicker();
	
	colorPickerCanvas.addEventListener("click", function(e) {
		var rect = colorPickerCanvas.getBoundingClientRect();
		var x = e.clientX - rect.left;
		var y = e.clientY - rect.top;
		
		var ctx = colorPickerCanvas.getContext("2d");
		var pixel = ctx.getImageData(x, y, 1, 1).data;
		var r = pixel[0];
		var g = pixel[1];
		var b = pixel[2];
		
		var colorString = "rgb(" + r + ", " + g + ", " + b + ")";
		selectedColorPreview.style.backgroundColor = colorString;
		selectedColorValue.textContent = "RGB(" + r + ", " + g + ", " + b + ")";
	});
	
	colorPickerCanvas.addEventListener("mousemove", function(e) {
		var rect = colorPickerCanvas.getBoundingClientRect();
		var x = e.clientX - rect.left;
		var y = e.clientY - rect.top;
		
		var ctx = colorPickerCanvas.getContext("2d");
		var pixel = ctx.getImageData(x, y, 1, 1).data;
		var r = pixel[0];
		var g = pixel[1];
		var b = pixel[2];
		
		var colorString = "rgb(" + r + ", " + g + ", " + b + ")";
		selectedColorPreview.style.backgroundColor = colorString;
		selectedColorValue.textContent = "RGB(" + r + ", " + g + ", " + b + ")";
	});
}

function drawColorPicker() {
	var ctx = colorPickerCanvas.getContext("2d");
	var width = colorPickerCanvas.width;
	var height = colorPickerCanvas.height;
	
	for (var y = 0; y < height; y++) {
		var lightness = 1 - (y / height);
		for (var x = 0; x < width; x++) {
			var hue = (x / width) * 360;
			var saturation = 1;
			
			var rgb = hslToRgb(hue / 360, saturation, lightness);
			ctx.fillStyle = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
			ctx.fillRect(x, y, 1, 1);
		}
	}
}

function hslToRgb(h, s, l) {
	var r, g, b;
	
	if (s === 0) {
		r = g = b = l;
	} else {
		var hue2rgb = function hue2rgb(p, q, t) {
			if (t < 0) t += 1;
			if (t > 1) t -= 1;
			if (t < 1/6) return p + (q - p) * 6 * t;
			if (t < 1/2) return q;
			if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
			return p;
		};
		
		var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
		var p = 2 * l - q;
		r = hue2rgb(p, q, h + 1/3);
		g = hue2rgb(p, q, h);
		b = hue2rgb(p, q, h - 1/3);
	}
	
	return {
		r: Math.round(r * 255),
		g: Math.round(g * 255),
		b: Math.round(b * 255)
	};
}

function setUpCustomControls() {
	squareCountSlider.addEventListener("input", function() {
		squareCountDisplay.textContent = this.value;
		if (currentMode === "custom") {
			numSquares = parseInt(this.value);
			similarColorsCount = Math.min(parseInt(similarCountSlider.value), numSquares - 1);
			reset();
		}
	});
	
	similarCountSlider.addEventListener("input", function() {
		similarCountDisplay.textContent = this.value;
		if (currentMode === "custom") {
			similarColorsCount = Math.min(parseInt(this.value), numSquares - 1);
			reset();
		}
	});
	
	maxWrongSlider.addEventListener("input", function() {
		maxWrongDisplay.textContent = this.value;
		maxWrongAttempts = parseInt(this.value);
	});
	
	pickerSizeSlider.addEventListener("input", function() {
		pickerSizeDisplay.textContent = this.value;
		pickerSize = parseInt(this.value);
		colorPickerCanvas.width = pickerSize;
		colorPickerCanvas.height = pickerSize;
		drawColorPicker();
	});
}

function setUpTitleAnimation() {
	titleInterval = setInterval(function() {
		animateTitleColor();
	}, 2000);
}

function animateTitleColor() {
	if (isCorrectMode) return;
	
	var startColor = getComputedStyle(titleBar).backgroundColor;
	var rgb = parseRgb(startColor);
	var targetHue = (currentTitleHue + 60) % 360;
	currentTitleHue = targetHue;
	
	var step = 0;
	var totalSteps = 30;
	
	var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
	var startHue = hsl.h;
	var endHue = targetHue;
	
	var animationInterval = setInterval(function() {
		step++;
		var progress = step / totalSteps;
		
		var currentHue = startHue + (endHue - startHue) * progress;
		var newRgb = hslToRgb(currentHue / 360, 0.5, 0.45);
		var colorString = "rgb(" + newRgb.r + ", " + newRgb.g + ", " + newRgb.b + ")";
		titleBar.style.backgroundColor = colorString;
		
		if (step >= totalSteps) {
			clearInterval(animationInterval);
		}
	}, 20);
}

function rgbToHsl(r, g, b) {
	r /= 255;
	g /= 255;
	b /= 255;
	
	var max = Math.max(r, g, b);
	var min = Math.min(r, g, b);
	var h, s, l = (max + min) / 2;
	
	if (max === min) {
		h = s = 0;
	} else {
		var d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		
		switch (max) {
			case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
			case g: h = ((b - r) / d + 2) / 6; break;
			case b: h = ((r - g) / d + 4) / 6; break;
		}
	}
	
	return { h: h * 360, s: s, l: l };
}

function parseRgb(rgbString) {
	var match = rgbString.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
	if (match) {
		return {
			r: parseInt(match[1]),
			g: parseInt(match[2]),
			b: parseInt(match[3])
		};
	}
	return { r: 70, g: 130, b: 180 };
}

function reset() {
	isCorrectMode = false;
	wrongAttempts = 0;
	document.body.style.backgroundColor = "#1a1a1a";
	document.body.classList.remove("correctBackground");
	
	colors = generateGameColors();
	pickedColor = pickColor();
	colorDisplay.textContent = pickedColor;
	resetButton.textContent = "New Colors";
	messageDisplay.textContent = "";
	
	for (var i = 0; i < squares.length; i++) {
		squares[i].classList.remove("faded");
		if (colors[i]) {
			squares[i].classList.remove("hidden");
			squares[i].style.backgroundColor = colors[i];
		} else {
			squares[i].classList.add("hidden");
		}
	}
	
	var defaultColor = "rgb(128, 128, 128)";
	selectedColorPreview.style.backgroundColor = defaultColor;
	selectedColorValue.textContent = "RGB(128, 128, 128)";
}

resetButton.addEventListener("click", function() {
	reset();
});

function changeColors(color) {
	for (var i = 0; i < squares.length; i++) {
		if (!squares[i].classList.contains("hidden")) {
			squares[i].classList.remove("faded");
			squares[i].style.backgroundColor = color;
		}
	}
}

function showAllColors() {
	for (var i = 0; i < squares.length; i++) {
		if (!squares[i].classList.contains("hidden")) {
			squares[i].classList.remove("faded");
			if (colors[i]) {
				squares[i].style.backgroundColor = colors[i];
			}
		}
	}
}

function pickColor() {
	var random = Math.floor(Math.random() * colors.length);
	return colors[random];
}

function generateGameColors() {
	var arr = [];
	
	var targetColorRgb = randomColorRgb();
	var targetColorString = "rgb(" + targetColorRgb.r + ", " + targetColorRgb.g + ", " + targetColorRgb.b + ")";
	
	arr.push(targetColorString);
	
	for (var i = 0; i < similarColorsCount && i < numSquares - 1; i++) {
		var similarColor = generateSimilarColor(targetColorRgb);
		arr.push(similarColor);
	}
	
	for (var i = arr.length; i < numSquares; i++) {
		arr.push(randomColor());
	}
	
	return shuffleArray(arr);
}

function generateSimilarColor(baseRgb) {
	var maxVariance = 40;
	var minVariance = 10;
	
	var varianceR = Math.floor(Math.random() * (maxVariance - minVariance + 1)) + minVariance;
	var varianceG = Math.floor(Math.random() * (maxVariance - minVariance + 1)) + minVariance;
	var varianceB = Math.floor(Math.random() * (maxVariance - minVariance + 1)) + minVariance;
	
	varianceR *= (Math.random() > 0.5 ? 1 : -1);
	varianceG *= (Math.random() > 0.5 ? 1 : -1);
	varianceB *= (Math.random() > 0.5 ? 1 : -1);
	
	var newR = Math.max(0, Math.min(255, baseRgb.r + varianceR));
	var newG = Math.max(0, Math.min(255, baseRgb.g + varianceG));
	var newB = Math.max(0, Math.min(255, baseRgb.b + varianceB));
	
	return "rgb(" + newR + ", " + newG + ", " + newB + ")";
}

function randomColorRgb() {
	var r = Math.floor(Math.random() * 256);
	var g = Math.floor(Math.random() * 256);
	var b = Math.floor(Math.random() * 256);
	return { r: r, g: g, b: b };
}

function randomColor() {
	var r = Math.floor(Math.random() * 256);
	var g = Math.floor(Math.random() * 256);
	var b = Math.floor(Math.random() * 256);
	return "rgb(" + r + ", " + g + ", " + b + ")";
}

function shuffleArray(array) {
	var currentIndex = array.length;
	var randomIndex;
	
	while (currentIndex !== 0) {
		randomIndex = Math.floor(Math.random() * currentIndex);
		currentIndex--;
		
		[array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
	}
	
	return array;
}
