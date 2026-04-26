var numSquares = 6;
var similarColorsCount = 3;
var colors = [];
var pickedColor;
var wrongAttempts = 0;
var maxWrongAttempts = 3;
var currentMode = "hard";
var pickerSize = 200;
var isCorrectMode = false;
var currentHue = 0;

var squares = document.querySelectorAll(".square");
var rgbDisplay = document.getElementById("rgbDisplay");
var messageDisplay = document.querySelector("#message");
var titleBar = document.getElementById("titleBar");
var resetButton = document.querySelector("#reset");
var modeButtons = document.querySelectorAll(".mode");
var sidebar = document.getElementById("sidebar");
var sidebarToggle = document.getElementById("sidebarToggle");
var colorPickerCanvas = document.getElementById("colorPicker");
var hueSliderCanvas = document.getElementById("hueSlider");
var selectedColorPreview = document.getElementById("selectedColorPreview");
var selectedColorValue = document.getElementById("selectedColorValue");
var targetHexInput = document.getElementById("targetHexInput");
var customSettings = document.getElementById("customSettings");
var squareCountSlider = document.getElementById("squareCount");
var squareCountDisplay = document.getElementById("squareCountDisplay");
var similarCountSlider = document.getElementById("similarCount");
var similarCountDisplay = document.getElementById("similarCountDisplay");
var maxWrongSlider = document.getElementById("maxWrong");
var maxWrongDisplay = document.getElementById("maxWrongDisplay");
var pickerSizeSlider = document.getElementById("pickerSize");
var pickerSizeDisplay = document.getElementById("pickerSizeDisplay");
var colorPickerArea = document.getElementById("colorPickerArea");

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
	setUpHexInput();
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
				handleCorrectColor(clickedColor);
			} else {
				this.classList.add("faded");
				messageDisplay.textContent = "Try Again";
				wrongAttempts++;
				
				if (wrongAttempts >= maxWrongAttempts) {
					handleGameOver();
				}
			}
		});
	}
}

function handleCorrectColor(color) {
	messageDisplay.textContent = "Correct!";
	resetButton.textContent = "Play Again?";
	changeColors(color);
	isCorrectMode = true;
	
	updateAllBackgrounds(color);
}

function updateAllBackgrounds(color) {
	var rgb = parseRgb(color);
	var brightness = calculateBrightness(rgb.r, rgb.g, rgb.b);
	
	titleBar.style.backgroundColor = color;
	colorPickerArea.style.backgroundColor = color;
	document.body.style.backgroundColor = color;
	
	if (brightness > 128) {
		titleBar.classList.remove("titleBar-dark");
		titleBar.classList.add("titleBar-light");
		sidebar.classList.remove("sidebar-dark");
		sidebar.classList.add("sidebar-light");
	} else {
		titleBar.classList.remove("titleBar-light");
		titleBar.classList.add("titleBar-dark");
		sidebar.classList.remove("sidebar-light");
		sidebar.classList.add("sidebar-dark");
	}
}

function calculateBrightness(r, g, b) {
	return (r * 299 + g * 587 + b * 114) / 1000;
}

function handleGameOver() {
	messageDisplay.textContent = "Game Over! Answer: " + pickedColor;
	showAllColors();
	
	setTimeout(function() {
		reset();
	}, 2000);
}

function setUpSidebar() {
	sidebarToggle.addEventListener("click", function() {
		sidebar.classList.toggle("collapsed");
	});
}

function setUpColorPicker() {
	colorPickerCanvas.width = pickerSize;
	colorPickerCanvas.height = pickerSize;
	hueSliderCanvas.width = 30;
	hueSliderCanvas.height = pickerSize;
	
	drawColorPicker();
	drawHueSlider();
	
	var isDraggingPicker = false;
	var isDraggingSlider = false;
	
	colorPickerCanvas.addEventListener("mousedown", function(e) {
		isDraggingPicker = true;
		updatePickerColor(e);
	});
	
	document.addEventListener("mousemove", function(e) {
		if (isDraggingPicker) {
			updatePickerColor(e);
		}
		if (isDraggingSlider) {
			updateHueSlider(e);
		}
	});
	
	document.addEventListener("mouseup", function() {
		isDraggingPicker = false;
		isDraggingSlider = false;
	});
	
	hueSliderCanvas.addEventListener("mousedown", function(e) {
		isDraggingSlider = true;
		updateHueSlider(e);
	});
	
	colorPickerCanvas.addEventListener("touchstart", function(e) {
		e.preventDefault();
		isDraggingPicker = true;
		updatePickerColor(e.touches[0]);
	});
	
	document.addEventListener("touchmove", function(e) {
		if (isDraggingPicker) {
			updatePickerColor(e.touches[0]);
		}
		if (isDraggingSlider) {
			updateHueSlider(e.touches[0]);
		}
	});
	
	document.addEventListener("touchend", function() {
		isDraggingPicker = false;
		isDraggingSlider = false;
	});
	
	hueSliderCanvas.addEventListener("touchstart", function(e) {
		e.preventDefault();
		isDraggingSlider = true;
		updateHueSlider(e.touches[0]);
	});
}

function updatePickerColor(e) {
	var rect = colorPickerCanvas.getBoundingClientRect();
	var x = (e.clientX || e.pageX) - rect.left;
	var y = (e.clientY || e.pageY) - rect.top;
	
	x = Math.max(0, Math.min(pickerSize - 1, x));
	y = Math.max(0, Math.min(pickerSize - 1, y));
	
	var ctx = colorPickerCanvas.getContext("2d");
	var pixel = ctx.getImageData(x, y, 1, 1).data;
	var r = pixel[0];
	var g = pixel[1];
	var b = pixel[2];
	
	var colorString = "rgb(" + r + ", " + g + ", " + b + ")";
	selectedColorPreview.style.backgroundColor = colorString;
	selectedColorValue.textContent = "RGB(" + r + ", " + g + ", " + b + ")";
}

function updateHueSlider(e) {
	var rect = hueSliderCanvas.getBoundingClientRect();
	var y = (e.clientY || e.pageY) - rect.top;
	
	y = Math.max(0, Math.min(pickerSize - 1, y));
	
	currentHue = (1 - y / pickerSize) * 360;
	drawColorPicker();
}

function drawColorPicker() {
	var ctx = colorPickerCanvas.getContext("2d");
	var width = colorPickerCanvas.width;
	var height = colorPickerCanvas.height;
	
	for (var y = 0; y < height; y++) {
		var lightness = 1 - (y / height);
		for (var x = 0; x < width; x++) {
			var saturation = x / width;
			
			var rgb = hslToRgb(currentHue / 360, saturation, lightness);
			ctx.fillStyle = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
			ctx.fillRect(x, y, 1, 1);
		}
	}
}

function drawHueSlider() {
	var ctx = hueSliderCanvas.getContext("2d");
	var width = hueSliderCanvas.width;
	var height = hueSliderCanvas.height;
	
	var gradient = ctx.createLinearGradient(0, 0, 0, height);
	for (var i = 0; i <= 360; i += 30) {
		var rgb = hslToRgb(i / 360, 1, 0.5);
		gradient.addColorStop(i / 360, "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")");
	}
	
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, width, height);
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

function rgbToHex(r, g, b) {
	return "#" + [r, g, b].map(function(x) {
		var hex = x.toString(16);
		return hex.length === 1 ? "0" + hex : hex;
	}).join("").toUpperCase();
}

function hexToRgb(hex) {
	hex = hex.replace("#", "");
	if (hex.length !== 6) return null;
	
	var r = parseInt(hex.substring(0, 2), 16);
	var g = parseInt(hex.substring(2, 4), 16);
	var b = parseInt(hex.substring(4, 6), 16);
	
	if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
	if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) return null;
	
	return { r: r, g: g, b: b };
}

function setUpHexInput() {
	targetHexInput.addEventListener("change", function() {
		var hex = this.value.trim();
		if (!hex.startsWith("#")) {
			hex = "#" + hex;
		}
		
		var rgb = hexToRgb(hex);
		if (rgb) {
			pickedColor = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
			rgbDisplay.textContent = pickedColor;
			targetHexInput.value = rgbToHex(rgb.r, rgb.g, rgb.b);
			
			regenerateColorsWithTarget(rgb);
		} else {
			messageDisplay.textContent = "Invalid HEX color";
		}
	});
	
	targetHexInput.addEventListener("keypress", function(e) {
		if (e.key === "Enter") {
			this.blur();
		}
	});
}

function regenerateColorsWithTarget(targetRgb) {
	colors = [];
	
	var targetColorString = "rgb(" + targetRgb.r + ", " + targetRgb.g + ", " + targetRgb.b + ")";
	colors.push(targetColorString);
	
	for (var i = 0; i < similarColorsCount && i < numSquares - 1; i++) {
		var similarColor = generateSimilarColor(targetRgb);
		colors.push(similarColor);
	}
	
	for (var i = colors.length; i < numSquares; i++) {
		colors.push(randomColor());
	}
	
	colors = shuffleArray(colors);
	
	for (var i = 0; i < squares.length; i++) {
		squares[i].classList.remove("faded");
		if (colors[i]) {
			squares[i].classList.remove("hidden");
			squares[i].style.backgroundColor = colors[i];
		} else {
			squares[i].classList.add("hidden");
		}
	}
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
		hueSliderCanvas.height = pickerSize;
		drawColorPicker();
		drawHueSlider();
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
		
		var currentHueAnim = startHue + (endHue - startHue) * progress;
		var newRgb = hslToRgb(currentHueAnim / 360, 0.5, 0.45);
		var colorString = "rgb(" + newRgb.r + ", " + newRgb.g + ", " + newRgb.b + ")";
		titleBar.style.backgroundColor = colorString;
		
		if (step >= totalSteps) {
			clearInterval(animationInterval);
		}
	}, 20);
}

function reset() {
	isCorrectMode = false;
	wrongAttempts = 0;
	
	titleBar.classList.remove("titleBar-light", "titleBar-dark");
	sidebar.classList.remove("sidebar-light", "sidebar-dark");
	
	document.body.style.backgroundColor = "#1a1a1a";
	titleBar.style.backgroundColor = "#4682b4";
	colorPickerArea.style.backgroundColor = "#252525";
	
	colors = generateGameColors();
	pickedColor = pickColor();
	
	var pickedRgb = parseRgb(pickedColor);
	rgbDisplay.textContent = pickedColor;
	targetHexInput.value = rgbToHex(pickedRgb.r, pickedRgb.g, pickedRgb.b);
	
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
